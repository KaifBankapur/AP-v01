"""
Hybrid Mode Backend Template - Cloud + Local
Tries cloud first, falls back to local Ollama
"""

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import os
import json
import time
from typing import List, Optional
import base64

app = FastAPI(title="Hybrid ML API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

CLOUD_PROVIDER = os.getenv("CLOUD_PROVIDER", "openai")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
DEFAULT_LOCAL_MODEL = os.getenv("DEFAULT_LOCAL_MODEL", "qwen2.5-coder:14b")
DEFAULT_CLOUD_MODEL = os.getenv("DEFAULT_CLOUD_MODEL", "gpt-4o-mini")

class PredictionRequest(BaseModel):
    text: str
    model: Optional[str] = None
    temperature: Optional[float] = 0.7
    prefer_cloud: Optional[bool] = True

class PredictionResponse(BaseModel):
    prediction: str
    provider: str
    model: str
    latency_ms: float
    fallback_used: bool = False

class ChatRequest(BaseModel):
    messages: List[dict]
    model: Optional[str] = None
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 1000
    prefer_cloud: Optional[bool] = True

class ChatResponse(BaseModel):
    response: str
    provider: str
    model: str
    latency_ms: float
    fallback_used: bool = False

async def call_openai(messages, model, temperature):
    async with httpx.AsyncClient() as client:
        r = await client.post("https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {OPENAI_API_KEY}", "Content-Type": "application/json"},
            json={"model": model, "messages": messages, "temperature": temperature}, timeout=30.0)
        if r.status_code != 200: raise Exception(f"OpenAI: {r.text}")
        return r.json()["choices"][0]["message"]["content"]

async def call_anthropic(messages, model, temperature):
    async with httpx.AsyncClient() as client:
        r = await client.post("https://api.anthropic.com/v1/messages",
            headers={"x-api-key": ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "Content-Type": "application/json"},
            json={"model": model, "max_tokens": 1000, "messages": messages, "temperature": temperature}, timeout=30.0)
        if r.status_code != 200: raise Exception(f"Anthropic: {r.text}")
        return r.json()["content"][0]["text"]

async def call_cloud(messages, model, temperature):
    if CLOUD_PROVIDER == "openai": return await call_openai(messages, model or DEFAULT_CLOUD_MODEL, temperature)
    elif CLOUD_PROVIDER == "anthropic": return await call_anthropic(messages, model or "claude-3-haiku-20240307", temperature)
    raise Exception(f"Unknown provider: {CLOUD_PROVIDER}")

async def call_local(messages, model, temperature, max_tokens=1000):
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{OLLAMA_URL}/api/chat",
            json={"model": model or DEFAULT_LOCAL_MODEL, "messages": messages, "stream": False,
                  "options": {"temperature": temperature, "num_predict": max_tokens}}, timeout=120.0)
        if r.status_code != 200: raise Exception(f"Ollama: {r.text}")
        return r.json()["message"]["content"]

async def call_hybrid(messages, model, temperature, max_tokens=1000, prefer_cloud=True):
    start = time.time()
    primary, fallback = (call_cloud, call_local) if prefer_cloud else (call_local, call_cloud)
    primary_name = "cloud" if prefer_cloud else "local"
    fallback_name = "local" if prefer_cloud else "cloud"
    primary_model = model or (DEFAULT_CLOUD_MODEL if prefer_cloud else DEFAULT_LOCAL_MODEL)
    fallback_model = model or (DEFAULT_LOCAL_MODEL if prefer_cloud else DEFAULT_CLOUD_MODEL)
    try:
        result = await primary(messages, primary_model, temperature)
        return result, primary_name, primary_model, (time.time()-start)*1000, False
    except:
        result = await fallback(messages, fallback_model, temperature)
        return result, fallback_name, fallback_model, (time.time()-start)*1000, True

@app.get("/health")
async def health():
    cloud_ok = bool(OPENAI_API_KEY if CLOUD_PROVIDER == "openai" else ANTHROPIC_API_KEY)
    local_ok = False
    models = []
    try:
        async with httpx.AsyncClient() as c:
            r = await c.get(f"{OLLAMA_URL}/api/tags", timeout=5.0)
            models = [m["name"] for m in r.json().get("models", [])]
            local_ok = True
    except: pass
    return {"status": "healthy", "cloud": {"provider": CLOUD_PROVIDER, "configured": cloud_ok},
            "local": {"url": OLLAMA_URL, "healthy": local_ok, "models": models}}

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    try:
        msgs = [{"role": "user", "content": request.text}]
        result, prov, model, lat, fb = await call_hybrid(msgs, request.model, request.temperature, 1000, request.prefer_cloud)
        return PredictionResponse(prediction=result, provider=prov, model=model, latency_ms=lat, fallback_used=fb)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        result, prov, model, lat, fb = await call_hybrid(request.messages, request.model, request.temperature, request.max_tokens, request.prefer_cloud)
        return ChatResponse(response=result, provider=prov, model=model, latency_ms=lat, fallback_used=fb)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/classify")
async def classify(text: str, labels: List[str], model: Optional[str] = None, prefer_cloud: bool = True):
    prompt = f"Classify into {', '.join(labels)}:\n\n{text}\n\nCategory:"
    msgs = [{"role": "user", "content": prompt}]
    result, prov, m, lat, fb = await call_hybrid(msgs, model, 0.0, 100, prefer_cloud)
    return {"classification": result.strip(), "provider": prov, "model": m, "latency_ms": lat, "fallback_used": fb}

@app.post("/summarize")
async def summarize(text: str, max_length: int = 150, model: Optional[str] = None, prefer_cloud: bool = True):
    prompt = f"Summarize in {max_length} words:\n\n{text}\n\nSummary:"
    msgs = [{"role": "user", "content": prompt}]
    result, prov, m, lat, fb = await call_hybrid(msgs, model, 0.3, 500, prefer_cloud)
    return {"summary": result, "provider": prov, "model": m, "latency_ms": lat, "fallback_used": fb}

@app.post("/analyze/image")
async def analyze_image(file: UploadFile = File(...), prompt: str = "Describe this image", prefer_cloud: bool = True):
    start = time.time()
    contents = await file.read()
    b64 = base64.b64encode(contents).decode("utf-8")
    if prefer_cloud:
        try:
            if OPENAI_API_KEY:
                msgs = [{"role": "user", "content": [{"type": "text", "text": prompt}, {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}}]}]
                result = await call_openai(msgs, "gpt-4o", 0.3)
                return {"analysis": result, "provider": "cloud", "model": "gpt-4o", "latency_ms": (time.time()-start)*1000, "fallback_used": False}
        except: pass
        msgs = [{"role": "user", "content": prompt, "images": [b64]}]
        result = await call_local(msgs, "llava:latest", 0.3, 500)
        return {"analysis": result, "provider": "local", "model": "llava:latest", "latency_ms": (time.time()-start)*1000, "fallback_used": True}
    else:
        try:
            msgs = [{"role": "user", "content": prompt, "images": [b64]}]
            result = await call_local(msgs, "llava:latest", 0.3, 500)
            return {"analysis": result, "provider": "local", "model": "llava:latest", "latency_ms": (time.time()-start)*1000, "fallback_used": False}
        except: pass
        if OPENAI_API_KEY:
            msgs = [{"role": "user", "content": [{"type": "text", "text": prompt}, {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}}]}]
            result = await call_openai(msgs, "gpt-4o", 0.3)
            return {"analysis": result, "provider": "cloud", "model": "gpt-4o", "latency_ms": (time.time()-start)*1000, "fallback_used": True}
        raise HTTPException(status_code=500, detail="No provider available")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
