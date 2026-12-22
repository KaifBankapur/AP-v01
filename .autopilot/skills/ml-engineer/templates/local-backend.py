"""
Local Mode Backend Template - Ollama-Based ML
Uses local Ollama models for inference
No API keys required, completely offline
"""

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import os
import json
from typing import List, Optional
import base64

app = FastAPI(title="Local ML API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ollama Configuration
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
DEFAULT_MODEL = os.getenv("DEFAULT_MODEL", "qwen2.5-coder:14b")

class PredictionRequest(BaseModel):
    text: str
    model: Optional[str] = None
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 1000

class PredictionResponse(BaseModel):
    prediction: str
    confidence: Optional[float] = None
    model: str
    eval_count: Optional[int] = None
    eval_duration: Optional[float] = None

class ChatRequest(BaseModel):
    messages: List[dict]
    model: Optional[str] = None
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 1000
    stream: Optional[bool] = False

class ChatResponse(BaseModel):
    response: str
    model: str
    eval_count: Optional[int] = None
    eval_duration: Optional[float] = None

class EmbeddingRequest(BaseModel):
    text: str
    model: Optional[str] = None

class EmbeddingResponse(BaseModel):
    embedding: List[float]
    model: str

# Ollama API calls
async def call_ollama_chat(messages: list, model: str = None, temperature: float = 0.7, max_tokens: int = 1000):
    model = model or DEFAULT_MODEL
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{OLLAMA_URL}/api/chat",
            json={
                "model": model,
                "messages": messages,
                "stream": False,
                "options": {
                    "temperature": temperature,
                    "num_predict": max_tokens
                }
            },
            timeout=120.0  # Longer timeout for local inference
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail=response.text)
        
        data = response.json()
        return {
            "content": data["message"]["content"],
            "model": data["model"],
            "eval_count": data.get("eval_count"),
            "eval_duration": data.get("eval_duration", 0) / 1e9  # Convert to seconds
        }

async def call_ollama_generate(prompt: str, model: str = None, temperature: float = 0.7, max_tokens: int = 1000):
    model = model or DEFAULT_MODEL
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": model,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": temperature,
                    "num_predict": max_tokens
                }
            },
            timeout=120.0
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail=response.text)
        
        data = response.json()
        return {
            "content": data["response"],
            "model": data["model"],
            "eval_count": data.get("eval_count"),
            "eval_duration": data.get("eval_duration", 0) / 1e9
        }

async def call_ollama_embeddings(text: str, model: str = None):
    model = model or "nomic-embed-text"
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{OLLAMA_URL}/api/embeddings",
            json={
                "model": model,
                "prompt": text
            },
            timeout=30.0
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail=response.text)
        
        data = response.json()
        return {
            "embedding": data["embedding"],
            "model": model
        }

@app.get("/health")
async def health():
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{OLLAMA_URL}/api/tags", timeout=5.0)
            models = response.json().get("models", [])
            return {
                "status": "healthy",
                "ollama_url": OLLAMA_URL,
                "default_model": DEFAULT_MODEL,
                "available_models": [m["name"] for m in models]
            }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e),
            "ollama_url": OLLAMA_URL
        }

@app.get("/models")
async def list_models():
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{OLLAMA_URL}/api/tags", timeout=10.0)
            data = response.json()
            return {"models": data.get("models", [])}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list models: {str(e)}")

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    try:
        messages = [{"role": "user", "content": request.text}]
        result = await call_ollama_chat(messages, request.model, request.temperature, request.max_tokens)
        
        return PredictionResponse(
            prediction=result["content"],
            confidence=None,  # Ollama doesn't provide confidence scores
            model=result["model"],
            eval_count=result.get("eval_count"),
            eval_duration=result.get("eval_duration")
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Prediction failed: {str(e)}")

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        result = await call_ollama_chat(request.messages, request.model, request.temperature, request.max_tokens)
        
        return ChatResponse(
            response=result["content"],
            model=result["model"],
            eval_count=result.get("eval_count"),
            eval_duration=result.get("eval_duration")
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
        result = await call_ollama_chat(messages, model, 0.0, 100)
        
        return {
            "classification": result["content"].strip(),
            "model": result["model"],
            "labels": labels,
            "eval_count": result.get("eval_count"),
            "eval_duration": result.get("eval_duration")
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
        result = await call_ollama_chat(messages, model, 0.3, 500)
        
        return {
            "summary": result["content"],
            "model": result["model"],
            "original_length": len(text.split()),
            "summary_length": len(result["content"].split()),
            "eval_count": result.get("eval_count"),
            "eval_duration": result.get("eval_duration")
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
        result = await call_ollama_chat(messages, model, 0.0, 1000)
        
        # Try to parse JSON from response
        try:
            extracted = json.loads(result["content"])
        except json.JSONDecodeError:
            extracted = {"raw": result["content"]}
        
        return {
            "extracted": extracted,
            "model": result["model"],
            "eval_count": result.get("eval_count"),
            "eval_duration": result.get("eval_duration")
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Extraction failed: {str(e)}")

@app.post("/embeddings", response_model=EmbeddingResponse)
async def embeddings(request: EmbeddingRequest):
    try:
        result = await call_ollama_embeddings(request.text, request.model)
        
        return EmbeddingResponse(
            embedding=result["embedding"],
            model=result["model"]
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Embedding failed: {str(e)}")

@app.post("/analyze/image")
async def analyze_image(file: UploadFile = File(...), prompt: str = "Describe this image", model: Optional[str] = None):
    try:
        # Read image
        contents = await file.read()
        base64_image = base64.b64encode(contents).decode("utf-8")
        
        # Use vision model
        model = model or "llava:latest"
        
        messages = [{
            "role": "user",
            "content": prompt,
            "images": [base64_image]
        }]
        
        result = await call_ollama_chat(messages, model, 0.3, 500)
        
        return {
            "analysis": result["content"],
            "model": result["model"],
            "eval_count": result.get("eval_count"),
            "eval_duration": result.get("eval_duration")
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Image analysis failed: {str(e)}")

@app.post("/code/generate")
async def generate_code(description: str, language: str = "python", model: Optional[str] = None):
    try:
        prompt = f"""Generate {language} code for the following description:

{description}

Return only the code, no explanations."""
        
        messages = [{"role": "user", "content": prompt}]
        result = await call_ollama_chat(messages, model or "qwen2.5-coder:14b", 0.2, 2000)
        
        return {
            "code": result["content"],
            "language": language,
            "model": result["model"],
            "eval_count": result.get("eval_count"),
            "eval_duration": result.get("eval_duration")
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Code generation failed: {str(e)}")

@app.post("/code/explain")
async def explain_code(code: str, language: str = "python", model: Optional[str] = None):
    try:
        prompt = f"""Explain the following {language} code:

```{language}
{code}
```

Provide a clear, concise explanation of what this code does."""
        
        messages = [{"role": "user", "content": prompt}]
        result = await call_ollama_chat(messages, model or "qwen2.5-coder:14b", 0.3, 1000)
        
        return {
            "explanation": result["content"],
            "language": language,
            "model": result["model"],
            "eval_count": result.get("eval_count"),
            "eval_duration": result.get("eval_duration")
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Code explanation failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
