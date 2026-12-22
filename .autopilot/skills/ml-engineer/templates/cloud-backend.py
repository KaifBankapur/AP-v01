"""
Cloud Mode Backend Template - API-Based ML
Uses hosted APIs (OpenAI, Anthropic, Google) for inference
No local model downloads required
"""

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import os
from typing import List, Optional
import base64
import json

app = FastAPI(title="Cloud ML API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Cloud API Configuration
CLOUD_PROVIDER = os.getenv("CLOUD_PROVIDER", "openai")  # "openai", "anthropic", "google"
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

# API URLs
OPENAI_URL = "https://api.openai.com/v1"
ANTHROPIC_URL = "https://api.anthropic.com/v1"
GOOGLE_URL = "https://generativelanguage.googleapis.com/v1beta"

class PredictionRequest(BaseModel):
    text: str
    model: Optional[str] = None
    temperature: Optional[float] = 0.7

class PredictionResponse(BaseModel):
    prediction: str
    confidence: Optional[float] = None
    provider: str
    model: str
    tokens_used: Optional[int] = None

class ChatRequest(BaseModel):
    messages: List[dict]
    model: Optional[str] = None
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 1000

class ChatResponse(BaseModel):
    response: str
    provider: str
    model: str
    tokens_used: Optional[int] = None

class ImageRequest(BaseModel):
    prompt: str
    model: Optional[str] = None
    size: Optional[str] = "1024x1024"

class ImageResponse(BaseModel):
    image_url: str
    provider: str
    model: str

# OpenAI API
async def call_openai(messages: list, model: str = "gpt-4o-mini", temperature: float = 0.7):
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured")
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{OPENAI_URL}/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENAI_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": model,
                "messages": messages,
                "temperature": temperature
            },
            timeout=30.0
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail=response.text)
        
        data = response.json()
        return {
            "content": data["choices"][0]["message"]["content"],
            "tokens": data.get("usage", {}).get("total_tokens")
        }

# Anthropic API
async def call_anthropic(messages: list, model: str = "claude-3-haiku-20240307", temperature: float = 0.7):
    if not ANTHROPIC_API_KEY:
        raise HTTPException(status_code=500, detail="Anthropic API key not configured")
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{ANTHROPIC_URL}/messages",
            headers={
                "x-api-key": ANTHROPIC_API_KEY,
                "anthropic-version": "2023-06-01",
                "Content-Type": "application/json"
            },
            json={
                "model": model,
                "max_tokens": 1000,
                "messages": messages,
                "temperature": temperature
            },
            timeout=30.0
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail=response.text)
        
        data = response.json()
        return {
            "content": data["content"][0]["text"],
            "tokens": data.get("usage", {}).get("input_tokens", 0) + data.get("usage", {}).get("output_tokens", 0)
        }

# Google API
async def call_google(messages: list, model: str = "gemini-pro", temperature: float = 0.7):
    if not GOOGLE_API_KEY:
        raise HTTPException(status_code=500, detail="Google API key not configured")
    
    # Convert messages to Google format
    contents = []
    for msg in messages:
        role = "user" if msg["role"] == "user" else "model"
        contents.append({"role": role, "parts": [{"text": msg["content"]}]})
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{GOOGLE_URL}/models/{model}:generateContent?key={GOOGLE_API_KEY}",
            headers={"Content-Type": "application/json"},
            json={
                "contents": contents,
                "generationConfig": {
                    "temperature": temperature
                }
            },
            timeout=30.0
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail=response.text)
        
        data = response.json()
        return {
            "content": data["candidates"][0]["content"]["parts"][0]["text"],
            "tokens": data.get("usageMetadata", {}).get("totalTokenCount")
        }

# Unified API call
async def call_cloud_api(messages: list, model: str = None, temperature: float = 0.7):
    if CLOUD_PROVIDER == "openai":
        model = model or "gpt-4o-mini"
        result = await call_openai(messages, model, temperature)
        return result, "openai", model
    elif CLOUD_PROVIDER == "anthropic":
        model = model or "claude-3-haiku-20240307"
        result = await call_anthropic(messages, model, temperature)
        return result, "anthropic", model
    elif CLOUD_PROVIDER == "google":
        model = model or "gemini-pro"
        result = await call_google(messages, model, temperature)
        return result, "google", model
    else:
        raise HTTPException(status_code=500, detail=f"Unknown cloud provider: {CLOUD_PROVIDER}")

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "provider": CLOUD_PROVIDER,
        "api_keys": {
            "openai": bool(OPENAI_API_KEY),
            "anthropic": bool(ANTHROPIC_API_KEY),
            "google": bool(GOOGLE_API_KEY)
        }
    }

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    try:
        messages = [{"role": "user", "content": request.text}]
        result, provider, model = await call_cloud_api(messages, request.model, request.temperature)
        
        return PredictionResponse(
            prediction=result["content"],
            confidence=None,  # Cloud APIs don't always provide confidence
            provider=provider,
            model=model,
            tokens_used=result.get("tokens")
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Prediction failed: {str(e)}")

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        result, provider, model = await call_cloud_api(request.messages, request.model, request.temperature)
        
        return ChatResponse(
            response=result["content"],
            provider=provider,
            model=model,
            tokens_used=result.get("tokens")
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Chat failed: {str(e)}")

@app.post("/classify")
async def classify(text: str, labels: List[str], model: Optional[str] = None):
    try:
        prompt = f"""Classify the following text into one of these categories: {', '.join(labels)}

Text: {text}

Return only the category name, nothing else."""
        
        messages = [{"role": "user", "content": prompt}]
        result, provider, used_model = await call_cloud_api(messages, model, 0.0)
        
        return {
            "classification": result["content"].strip(),
            "provider": provider,
            "model": used_model,
            "labels": labels
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Classification failed: {str(e)}")

@app.post("/summarize")
async def summarize(text: str, max_length: int = 150, model: Optional[str] = None):
    try:
        prompt = f"""Summarize the following text in {max_length} words or less:

{text}

Summary:"""
        
        messages = [{"role": "user", "content": prompt}]
        result, provider, used_model = await call_cloud_api(messages, model, 0.3)
        
        return {
            "summary": result["content"],
            "provider": provider,
            "model": used_model,
            "original_length": len(text.split()),
            "summary_length": len(result["content"].split())
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Summarization failed: {str(e)}")

@app.post("/extract")
async def extract(text: str, schema: dict, model: Optional[str] = None):
    try:
        prompt = f"""Extract information from the following text according to this schema:

Schema: {json.dumps(schema, indent=2)}

Text: {text}

Return the extracted information as JSON."""
        
        messages = [{"role": "user", "content": prompt}]
        result, provider, used_model = await call_cloud_api(messages, model, 0.0)
        
        # Try to parse JSON from response
        try:
            extracted = json.loads(result["content"])
        except json.JSONDecodeError:
            extracted = {"raw": result["content"]}
        
        return {
            "extracted": extracted,
            "provider": provider,
            "model": used_model
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Extraction failed: {str(e)}")

@app.post("/analyze/image")
async def analyze_image(file: UploadFile = File(...), prompt: str = "Describe this image"):
    try:
        contents = await file.read()
        base64_image = base64.b64encode(contents).decode("utf-8")
        
        if CLOUD_PROVIDER == "openai":
            messages = [{
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"}}
                ]
            }]
            result, provider, model = await call_cloud_api(messages, "gpt-4o", 0.3)
        else:
            # For other providers, we'd need different handling
            raise HTTPException(status_code=400, detail="Image analysis only supported with OpenAI")
        
        return {
            "analysis": result["content"],
            "provider": provider,
            "model": model
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Image analysis failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
