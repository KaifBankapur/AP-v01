"""
Text Generation App - Backend Template
Use this template for text generation tasks (e.g., chatbots, content generation, summarization)
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import pipeline, AutoTokenizer, AutoModelForCausalLM
import torch
from typing import List, Optional
import asyncio

app = FastAPI(title="Text Generation API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model configuration
MODEL_NAME = "llama-3.2-1b"  # or "mistral-7b", "gpt2", etc.
MAX_LENGTH = 512
TEMPERATURE = 0.7
TOP_P = 0.9

# Load model
tokenizer = None
model = None

def get_model():
    global tokenizer, model
    if tokenizer is None:
        tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
        model = AutoModelForCausalLM.from_pretrained(
            MODEL_NAME,
            torch_dtype=torch.float16,
            device_map="auto"
        )
    return tokenizer, model

class GenerationRequest(BaseModel):
    prompt: str
    max_length: Optional[int] = MAX_LENGTH
    temperature: Optional[float] = TEMPERATURE
    top_p: Optional[float] = TOP_P
    num_return_sequences: Optional[int] = 1

class GenerationResponse(BaseModel):
    generated_text: str
    prompt: str
    tokens_generated: int

class ChatRequest(BaseModel):
    messages: List[dict]  # [{"role": "user", "content": "..."}]
    max_length: Optional[int] = MAX_LENGTH
    temperature: Optional[float] = TEMPERATURE

class ChatResponse(BaseModel):
    response: str
    messages: List[dict]

@app.get("/health")
async def health():
    return {"status": "healthy", "model": MODEL_NAME, "model_loaded": model is not None}

@app.post("/generate", response_model=GenerationResponse)
async def generate(request: GenerationRequest):
    try:
        tok, m = get_model()
        
        inputs = tok(request.prompt, return_tensors="pt")
        if torch.cuda.is_available():
            inputs = {k: v.to(m.device) for k, v in inputs.items()}
        
        with torch.no_grad():
            outputs = m.generate(
                **inputs,
                max_new_tokens=request.max_length,
                temperature=request.temperature,
                top_p=request.top_p,
                num_return_sequences=request.num_return_sequences,
                do_sample=True,
                pad_token_id=tok.eos_token_id
            )
        
        generated = tok.decode(outputs[0], skip_special_tokens=True)
        tokens_generated = outputs.shape[1] - inputs["input_ids"].shape[1]
        
        return GenerationResponse(
            generated_text=generated[len(request.prompt):],
            prompt=request.prompt,
            tokens_generated=tokens_generated
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Generation failed: {str(e)}")

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        tok, m = get_model()
        
        # Format messages for chat model
        prompt = ""
        for msg in request.messages:
            if msg["role"] == "user":
                prompt += f"<|user|>\n{msg['content']}\n"
            elif msg["role"] == "assistant":
                prompt += f"<|assistant|>\n{msg['content']}\n"
        prompt += "<|assistant|>\n"
        
        inputs = tok(prompt, return_tensors="pt")
        if torch.cuda.is_available():
            inputs = {k: v.to(m.device) for k, v in inputs.items()}
        
        with torch.no_grad():
            outputs = m.generate(
                **inputs,
                max_new_tokens=request.max_length,
                temperature=request.temperature,
                do_sample=True,
                pad_token_id=tok.eos_token_id
            )
        
        response = tok.decode(outputs[0], skip_special_tokens=True)
        response = response[len(prompt):]
        
        # Add response to messages
        messages = request.messages + [{"role": "assistant", "content": response}]
        
        return ChatResponse(response=response, messages=messages)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Chat failed: {str(e)}")

@app.post("/summarize")
async def summarize(text: str, max_length: int = 150):
    try:
        # Option 1: Use summarization pipeline
        summarizer = pipeline("summarization", model="facebook/bart-large-cnn")
        summary = summarizer(text, max_length=max_length, min_length=30, do_sample=False)
        return {"summary": summary[0]["summary_text"]}
        
        # Option 2: Use your custom model
        # tok, m = get_model()
        # inputs = tok(f"Summarize: {text}", return_tensors="pt")
        # outputs = m.generate(**inputs, max_length=max_length)
        # return {"summary": tok.decode(outputs[0], skip_special_tokens=True)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Summarization failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
