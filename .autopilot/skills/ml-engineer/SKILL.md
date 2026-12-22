---
name: ml-engineer
description: Transform any request into a real-time working ML-based web application. Handles algorithm selection, model choice, data pipeline, training, deployment, and frontend/backend — using existing system agents and tools.
---

# ML Engineer Skill

You are an expert ML engineer. When this skill is loaded, you transform any user request into a complete, working ML-based application with real-time inference.

## Core Principle

**Input:** User's ML request (e.g., "build a sentiment analysis app", "create an image classifier", "make a recommendation engine")

**Output:** Complete working application with:
- Backend API (FastAPI/Flask/Express)
- ML model (trained or pre-trained)
- Frontend (React/Next.js/Vue)
- Real-time inference
- Deployment configuration

## Decision Framework

### Step 1: Understand the Request

Analyze the user's request and extract:
- **Task type:** Classification, regression, generation, recommendation, detection, etc.
- **Data type:** Text, image, audio, video, tabular, time-series
- **Deployment target:** Web app, mobile, API, edge device
- **Latency requirement:** Real-time (< 100ms), near-real-time (< 1s), batch
- **Scale requirement:** Single user, small team, enterprise

### Step 2: Select the Algorithm

Use this decision tree:

```
Task Type?
├── Classification
│   ├── Text → BERT, RoBERTa, DistilBERT
│   ├── Image → ResNet, EfficientNet, Vision Transformer
│   ├── Tabular → XGBoost, LightGBM, CatBoost
│   └── Audio → Wav2Vec, Whisper
├── Regression
│   ├── Tabular → XGBoost, LightGBM, Neural Network
│   ├── Time-series → LSTM, Transformer, Prophet
│   └── Image → U-Net, Segmentation models
├── Generation
│   ├── Text → GPT, LLaMA, Mistral
│   ├── Image → Stable Diffusion, DALL-E, Midjourney
│   ├── Audio → Bark, VALL-E
│   └── Video → Sora, Runway
├── Recommendation
│   ├── Collaborative filtering → Matrix Factorization, Neural CF
│   ├── Content-based → TF-IDF, embeddings
│   └── Hybrid → Two-tower models, Graph Neural Networks
├── Detection
│   ├── Object → YOLO, Faster R-CNN, DETR
│   ├── Face → RetinaFace, MTCNN
│   └── Anomaly → Isolation Forest, Autoencoders
└── Clustering
    ├── K-means, DBSCAN, HDBSCAN
    └── Topic modeling → LDA, BERTopic
```

### Step 3: Detect Execution Mode

**Check the current mode before selecting models:**

```python
# Read autopilot.json to detect mode
import json

with open("autopilot.json", "r") as f:
    config = json.load(f)

mode = config.get("local", {}).get("mode", "cloud")
# Options: "cloud", "local", "hybrid"
```

**Mode Definitions:**

| Mode | Description | Models Used | API Access |
|---|---|---|---|
| **cloud** | All inference via hosted APIs | OpenAI, Anthropic, Google | Requires API keys |
| **local** | All inference via local models | Ollama, AirLLM | No API keys needed |
| **hybrid** | Prefers cloud, falls back to local | Cloud first, local backup | API keys + local models |

**Mode Detection Rules:**

```
if mode == "cloud":
    → Use hosted APIs (OpenAI, Anthropic, etc.)
    → No local model downloads
    → Requires API keys in config
    → Best accuracy, higher cost

elif mode == "local":
    → Use Ollama models only
    → Download models locally
    → No API keys needed
    → Good accuracy, zero cost

elif mode == "hybrid":
    → Try cloud first
    → If cloud fails/unavailable, use local
    → Best of both worlds
    → Requires API keys + local models
```

### Step 4: Choose the Model (Mode-Aware)

**For Cloud Mode:**

| Use Case | Recommended Model | Provider | Cost |
|---|---|---|---|
| Text classification | `gpt-4o-mini` | OpenAI | $0.15/1M tokens |
| Sentiment analysis | `claude-3-haiku` | Anthropic | $0.25/1M tokens |
| Text generation | `gpt-4o` | OpenAI | $2.50/1M tokens |
| Text generation | `claude-sonnet-4-20250514` | Anthropic | $3.00/1M tokens |
| Image analysis | `gpt-4o` | OpenAI | $2.50/1M tokens |
| Embeddings | `text-embedding-3-small` | OpenAI | $0.02/1M tokens |

**For Local Mode:**

| Use Case | Recommended Model | Size | RAM |
|---|---|---|---|
| Text classification | `qwen2.5-coder:1.5b` | 1.5B | 4GB |
| Sentiment analysis | `llama3.2:3b` | 3B | 6GB |
| Text generation | `qwen2.5-coder:7b` | 7B | 10GB |
| Text generation | `qwen2.5-coder:14b` | 14B | 18GB |
| Code generation | `qwen2.5-coder:14b` | 14B | 18GB |
| Embeddings | `nomic-embed-text` | 137M | 1GB |

**For Hybrid Mode:**

```python
# Hybrid mode: try cloud, fallback to local
try:
    # Try cloud first
    result = call_cloud_api(request)
except (APIError, RateLimitError):
    # Fallback to local
    result = call_local_ollama(request)
```

### Step 5: Select the Algorithm

Use this decision tree:

```
Task Type?
├── Classification
│   ├── Text → BERT, RoBERTa, DistilBERT
│   ├── Image → ResNet, EfficientNet, Vision Transformer
│   ├── Tabular → XGBoost, LightGBM, CatBoost
│   └── Audio → Wav2Vec, Whisper
├── Regression
│   ├── Tabular → XGBoost, LightGBM, Neural Network
│   ├── Time-series → LSTM, Transformer, Prophet
│   └── Image → U-Net, Segmentation models
├── Generation
│   ├── Text → GPT, LLaMA, Mistral
│   ├── Image → Stable Diffusion, DALL-E, Midjourney
│   ├── Audio → Bark, VALL-E
│   └── Video → Sora, Runway
├── Recommendation
│   ├── Collaborative filtering → Matrix Factorization, Neural CF
│   ├── Content-based → TF-IDF, embeddings
│   └── Hybrid → Two-tower models, Graph Neural Networks
├── Detection
│   ├── Object → YOLO, Faster R-CNN, DETR
│   ├── Face → RetinaFace, MTCNN
│   └── Anomaly → Isolation Forest, Autoencoders
└── Clustering
    ├── K-means, DBSCAN, HDBSCAN
    └── Topic modeling → LDA, BERTopic
```

### Step 6: Choose the Model

**For each algorithm, select the specific model based on:**

| Factor | Consideration |
|---|---|
| **Accuracy** | Benchmark scores on relevant datasets |
| **Speed** | Inference time per prediction |
| **Size** | Model file size, memory usage |
| **Cost** | API pricing (if using hosted models) |
| **License** | Open-source vs commercial |
| **Ease of use** | HuggingFace integration, documentation |

### Step 4: Design the Architecture

**Standard ML App Architecture:**

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND                              │
│              React / Next.js / Vue                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │ Input Form  │  │ Results     │  │ Dashboard   │     │
│  │ (file/text) │  │ Display     │  │ (metrics)   │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    BACKEND API                           │
│              FastAPI / Flask / Express                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │ /predict    │  │ /train      │  │ /health     │     │
│  │ POST        │  │ POST        │  │ GET         │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    ML PIPELINE                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │ Preprocess  │→ │ Model       │→ │ Postprocess │     │
│  │             │  │ Inference   │  │             │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    STORAGE                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │ Model Files │  │ Training    │  │ Results     │     │
│  │ (.pt, .onnx)│  │ Data        │  │ Cache       │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────────────────────────────────────┘
```

### Step 5: Select the Template Based on Mode

**After detecting the mode (Step 3), use the corresponding template:**

| Mode | Template File | Backend | When to Use |
|---|---|---|---|
| **cloud** | `templates/cloud-backend.py` | FastAPI + OpenAI/Anthropic/Google | API keys available, need best accuracy |
| **local** | `templates/local-backend.py` | FastAPI + Ollama | No API keys, offline, privacy required |
| **hybrid** | `templates/hybrid-backend.py` | FastAPI + Cloud + Ollama fallback | Best reliability, automatic failover |

**Template Selection Logic:**

```python
# Read mode from autopilot.json
mode = config.get("local", {}).get("mode", "cloud")

if mode == "cloud":
    # Use templates/cloud-backend.py
    # Requires: OPENAI_API_KEY or ANTHROPIC_API_KEY
    # Models: gpt-4o-mini, claude-3-haiku, etc.
    
elif mode == "local":
    # Use templates/local-backend.py
    # Requires: Ollama running locally
    # Models: qwen2.5-coder:14b, llama3.2:3b, etc.
    
elif mode == "hybrid":
    # Use templates/hybrid-backend.py
    # Requires: API keys + Ollama
    # Behavior: cloud first, local fallback
```

**Frontend:** Use `templates/App.jsx` for all modes — it's mode-agnostic.

## Implementation Workflow

### Phase 1: Project Setup

```bash
# 1. Create project structure
mkdir -p ml-app/{backend,frontend,models,data,scripts}
cd ml-app

# 2. Initialize backend
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install fastapi uvicorn transformers torch pillow numpy pandas scikit-learn

# 3. Initialize frontend
cd ../frontend
npx create-react-app .  # or next create, vue create
npm install axios react-dropzone recharts

# 4. Create requirements.txt
cd ../backend
pip freeze > requirements.txt

# 5. Create Docker setup
touch Dockerfile docker-compose.yml
```

### Phase 2: Backend Implementation

**Template: `backend/main.py`**

```python
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
from transformers import pipeline
import numpy as np
from typing import List, Optional

app = FastAPI(title="ML API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model (lazy loading)
model = None

def get_model():
    global model
    if model is None:
        # REPLACE WITH YOUR MODEL
        model = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")
    return model

class PredictionRequest(BaseModel):
    text: str
    # Add more fields as needed

class PredictionResponse(BaseModel):
    prediction: str
    confidence: float
    # Add more fields as needed

class BatchPredictionRequest(BaseModel):
    texts: List[str]

class BatchPredictionResponse(BaseModel):
    predictions: List[PredictionResponse]

@app.get("/health")
async def health():
    return {"status": "healthy", "model_loaded": model is not None}

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    m = get_model()
    result = m(request.text)[0]
    return PredictionResponse(
        prediction=result["label"],
        confidence=result["score"]
    )

@app.post("/predict/batch", response_model=BatchPredictionResponse)
async def predict_batch(request: BatchPredictionRequest):
    m = get_model()
    results = m(request.texts)
    predictions = [
        PredictionResponse(prediction=r["label"], confidence=r["score"])
        for r in results
    ]
    return BatchPredictionResponse(predictions=predictions)

@app.post("/predict/file")
async def predict_file(file: UploadFile = File(...)):
    content = await file.read()
    # Process file based on type
    # For text files:
    text = content.decode("utf-8")
    m = get_model()
    result = m(text)[0]
    return PredictionResponse(
        prediction=result["label"],
        confidence=result["score"]
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### Phase 3: Frontend Implementation

**Template: `frontend/src/App.jsx`**

```jsx
import React, { useState, useCallback } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(`${API_URL}/predict`, {
        text: input
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>ML Prediction App</h1>
      </header>
      
      <main className="App-main">
        <form onSubmit={handleSubmit}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter text to analyze..."
            rows={5}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Predicting...' : 'Predict'}
          </button>
        </form>

        {error && (
          <div className="error">
            <h3>Error</h3>
            <p>{error}</p>
          </div>
        )}

        {result && (
          <div className="result">
            <h3>Result</h3>
            <p><strong>Prediction:</strong> {result.prediction}</p>
            <p><strong>Confidence:</strong> {(result.confidence * 100).toFixed(2)}%</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
```

### Phase 4: Model Training (If Needed)

**Template: `scripts/train.py`**

```python
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score
import torch
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification,
    TrainingArguments,
    Trainer
)
from datasets import Dataset

# Load data
df = pd.read_csv("../data/training_data.csv")

# Split data
train_df, test_df = train_test_split(df, test_size=0.2, random_state=42)

# Tokenize
model_name = "distilbert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(model_name)

def tokenize_function(examples):
    return tokenizer(examples["text"], padding="max_length", truncation=True)

train_dataset = Dataset.from_pandas(train_df)
test_dataset = Dataset.from_pandas(test_df)

train_dataset = train_dataset.map(tokenize_function, batched=True)
test_dataset = test_dataset.map(tokenize_function, batched=True)

# Load model
model = AutoModelForSequenceClassification.from_pretrained(
    model_name,
    num_labels=2  # Adjust for your task
)

# Training arguments
training_args = TrainingArguments(
    output_dir="../models/checkpoints",
    num_train_epochs=3,
    per_device_train_batch_size=16,
    per_device_eval_batch_size=16,
    warmup_steps=500,
    weight_decay=0.01,
    logging_dir="../logs",
    logging_steps=10,
    evaluation_strategy="epoch",
    save_strategy="epoch",
    load_best_model_at_end=True,
)

# Metrics
def compute_metrics(pred):
    labels = pred.label_ids
    preds = pred.predictions.argmax(-1)
    accuracy = accuracy_score(labels, preds)
    f1 = f1_score(labels, preds, average="weighted")
    return {"accuracy": accuracy, "f1": f1}

# Train
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=train_dataset,
    eval_dataset=test_dataset,
    compute_metrics=compute_metrics,
)

trainer.train()

# Save model
model.save_pretrained("../models/final")
tokenizer.save_pretrained("../models/final")

print("Training complete!")
```

### Phase 5: Docker Deployment

**Template: `Dockerfile` (Backend)**

```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Download model during build
RUN python -c "from transformers import pipeline; pipeline('sentiment-analysis', model='distilbert-base-uncased-finetuned-sst-2-english')"

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Template: `docker-compose.yml`**

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - MODEL_PATH=/models/final
    volumes:
      - ./models:/models
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_API_URL=http://localhost:8000
    depends_on:
      - backend

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - backend
      - frontend
```

## Agent Integration

### Using Existing Agents

**Agent: build**
- Use for implementing ML pipelines, model loading, API endpoints
- Handles file creation, code generation, dependencies
- Example: "Use the build agent to create the FastAPI backend with model loading"

**Agent: debug**
- Use for fixing model errors, debugging training, resolving API issues
- Reads error logs, tests model inference, fixes bugs
- Example: "Use the debug agent to fix the CUDA out of memory error"

**Agent: ask**
- Use for understanding ML concepts, explaining algorithms, reviewing architecture
- Read-only, can search documentation and explain
- Example: "Use the ask agent to explain why we chose BERT over GPT for classification"

**Agent: plan**
- Use for designing ML architecture, planning training pipeline, creating roadmap
- Read-only, produces markdown plans
- Example: "Use the plan agent to design the recommendation system architecture"

**Agent: multitask**
- Use for parallel tasks like training multiple models, processing batches
- Spawns sub-agents for parallel execution
- Example: "Use the multitask agent to train and evaluate 3 different models simultaneously"

### Agent Selection Rules

| Task | Agent | Why |
|---|---|---|
| Implement ML pipeline | build | Code generation, file creation |
| Fix model error | debug | Error diagnosis, code fixes |
| Explain algorithm | ask | Read-only explanation |
| Design architecture | plan | Planning and documentation |
| Train multiple models | multitask | Parallel execution |
| Review code | ask + build | Analysis then implementation |

## Tool Integration

### Tools You Can Use

| Tool | Purpose | Example |
|---|---|---|
| `read` | Read data files, model configs, existing code | Read training data, model documentation |
| `edit` | Modify code, fix bugs, update configs | Fix model loading, update API endpoints |
| `write` | Create new files, generate code | Create training script, generate frontend |
| `bash` | Run commands, install packages, train models | `pip install`, `python train.py`, `docker build` |
| `grep` | Search codebase for patterns | Find model loading code, search for errors |
| `glob` | Find files by pattern | Find all .py files, find model checkpoints |

### Tool Usage Patterns

**Data Exploration:**
```bash
# Read data
read data/training_data.csv

# Search for data files
glob **/*.csv

# Check data statistics
bash: python -c "import pandas as pd; df = pd.read_csv('data/training_data.csv'); print(df.describe())"
```

**Model Training:**
```bash
# Install dependencies
bash: pip install transformers datasets torch

# Run training
bash: python scripts/train.py

# Check training logs
read logs/training.log
```

**API Development:**
```bash
# Create API file
write backend/main.py

# Test API
bash: curl -X POST http://localhost:8000/predict -H "Content-Type: application/json" -d '{"text": "test"}'

# Fix API error
edit backend/main.py (fix the bug)
```

## ML Framework Selection

### Decision Guide

| Framework | Best For | Pros | Cons |
|---|---|---|---|
| **PyTorch** | Research, custom models | Flexible, dynamic graphs | Steeper learning curve |
| **TensorFlow** | Production, mobile | TFLite, TF Serving | Verbose, static graphs |
| **HuggingFace** | NLP, transformers | Easy, pre-trained models | Limited to transformers |
| **scikit-learn** | Traditional ML | Simple, fast, many algorithms | No deep learning |
| **XGBoost** | Tabular data | Fast, accurate, interpretable | Not for unstructured data |
| **ONNX** | Deployment, edge | Framework agnostic, optimized | Extra conversion step |
| **FastAI** | Rapid prototyping | High-level API, good defaults | Less control |

### Recommended Stack

**For NLP tasks:**
- Training: HuggingFace + PyTorch
- Inference: HuggingFace Pipeline
- API: FastAPI
- Frontend: React

**For Computer Vision:**
- Training: PyTorch + torchvision
- Inference: ONNX Runtime or TorchServe
- API: FastAPI
- Frontend: React + Canvas

**For Tabular Data:**
- Training: XGBoost + scikit-learn
- Inference: XGBoost native
- API: FastAPI
- Frontend: React + Recharts

**For Real-time Apps:**
- Training: PyTorch
- Inference: TensorRT or ONNX Runtime
- API: FastAPI + WebSockets
- Frontend: React + Socket.io

## Performance Optimization

### Speed Optimization

1. **Model quantization:**
   ```python
   from transformers import AutoModelForSequenceClassification
   model = AutoModelForSequenceClassification.from_pretrained(model_name)
   model = torch.quantization.quantize_dynamic(model, {torch.nn.Linear}, dtype=torch.qint8)
   ```

2. **Model distillation:**
   ```python
   from transformers import DistilBertForSequenceClassification
   # Use smaller model trained to mimic larger model
   ```

3. **ONNX conversion:**
   ```python
   import torch
   torch.onnx.export(model, dummy_input, "model.onnx", opset_version=11)
   ```

4. **Batch processing:**
   ```python
   # Process multiple inputs at once
   results = model.batch_predict(texts)
   ```

5. **Caching:**
   ```python
   from functools import lru_cache
   @lru_cache(maxsize=1000)
   def predict(text):
       return model(text)
   ```

### Memory Optimization

1. **Gradient checkpointing:**
   ```python
   training_args = TrainingArguments(
       gradient_checkpointing=True,
       ...
   )
   ```

2. **Mixed precision training:**
   ```python
   training_args = TrainingArguments(
       fp16=True,
       ...
   )
   ```

3. **Model parallelism:**
   ```python
   model = AutoModelForSequenceClassification.from_pretrained(
       model_name,
       device_map="auto"
   )
   ```

## Monitoring & Observability

### Metrics to Track

| Metric | What | How |
|---|---|---|
| **Latency** | Prediction time | Time each request |
| **Throughput** | Requests per second | Count requests |
| **Accuracy** | Prediction quality | Log predictions vs ground truth |
| **Error rate** | Failed predictions | Count errors |
| **Model drift** | Data distribution shift | Compare recent vs training data |
| **Resource usage** | CPU/GPU/memory | System metrics |

### Implementation

```python
import time
from prometheus_client import Counter, Histogram, generate_latest

# Metrics
PREDICTION_COUNT = Counter('predictions_total', 'Total predictions')
PREDICTION_LATENCY = Histogram('prediction_latency_seconds', 'Prediction latency')

@app.post("/predict")
async def predict(request: PredictionRequest):
    start_time = time.time()
    
    try:
        result = model(request.text)[0]
        PREDICTION_COUNT.inc()
        
        latency = time.time() - start_time
        PREDICTION_LATENCY.observe(latency)
        
        return PredictionResponse(
            prediction=result["label"],
            confidence=result["score"],
            latency=latency
        )
    except Exception as e:
        PREDICTION_COUNT.inc()
        raise

@app.get("/metrics")
async def metrics():
    return generate_latest()
```

## Error Handling

### Common Errors and Solutions

| Error | Cause | Solution |
|---|---|---|
| `CUDA out of memory` | Model too large for GPU | Reduce batch size, use smaller model, quantize |
| `Model not found` | Wrong model path | Check model loading code, verify path |
| `Tokenization error` | Wrong tokenizer | Use tokenizer matching the model |
| `API timeout` | Slow inference | Optimize model, use async, add caching |
| `Import error` | Missing dependency | Add to requirements.txt, reinstall |
| `Shape mismatch` | Wrong input format | Check preprocessing, verify dimensions |

### Error Handling Template

```python
from fastapi import HTTPException
from pydantic import BaseModel

class ErrorResponse(BaseModel):
    error: str
    detail: str
    suggestion: str

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content=ErrorResponse(
            error="Internal server error",
            detail=str(exc),
            suggestion="Check logs for details"
        ).dict()
    )

@app.post("/predict")
async def predict(request: PredictionRequest):
    try:
        result = model(request.text)[0]
        return PredictionResponse(...)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Prediction failed: {str(e)}"
        )
```

## Complete Example: Sentiment Analysis App

### Project Structure

```
sentiment-app/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json
│   └── Dockerfile
├── models/
│   └── .gitkeep
├── data/
│   └── sample_data.csv
├── scripts/
│   └── train.py
├── docker-compose.yml
└── README.md
```

### Quick Start Commands

```bash
# 1. Clone/create project
mkdir sentiment-app && cd sentiment-app

# 2. Create backend
mkdir backend && cd backend
# Create main.py (use template above)
# Create requirements.txt
pip install -r requirements.txt

# 3. Start backend
uvicorn main:app --reload --port 8000

# 4. Create frontend (new terminal)
cd ../frontend
npx create-react-app .
# Create App.jsx (use template above)
npm start

# 5. Test
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"text": "This is amazing!"}'
```

## When to Use This Skill

Use this skill when the user requests:
- Building any ML-based application
- Creating a prediction API
- Training a custom model
- Deploying ML models
- Building recommendation systems
- Creating image classifiers
- Building sentiment analysis tools
- Any task requiring ML/AI with a working frontend

## Skill Activation

When this skill is loaded:
1. Analyze the user's ML request
2. Select the best algorithm and model
3. Design the architecture
4. Use `build` agent to implement
5. Use `debug` agent to fix issues
6. Use `ask` agent to explain decisions
7. Test and verify the application
8. Provide deployment instructions

## Important Notes

- Always prefer pre-trained models when possible (faster, cheaper)
- Use HuggingFace for NLP tasks (best ecosystem)
- Use PyTorch for custom models (most flexible)
- Use FastAPI for ML APIs (async, fast, easy)
- Use React for frontends (large ecosystem)
- Always add error handling and loading states
- Always add health checks for production
- Always add monitoring and logging
- Always use virtual environments
- Always pin dependencies in requirements.txt
