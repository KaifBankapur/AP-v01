# ML Engineer Skill

A comprehensive skill for building ML-based applications with real-time inference.

## What This Skill Does

When loaded, this skill transforms any ML request into a complete, working application with:
- **Backend API** (FastAPI/Flask/Express)
- **ML Model** (trained or pre-trained)
- **Frontend** (React/Next.js/Vue)
- **Real-time Inference**
- **Deployment Configuration**

## Supported ML Tasks

| Task | Template | Description |
|---|---|---|
| **Text Classification** | `templates/text-classification.py` | Sentiment analysis, topic classification, spam detection |
| **Image Classification** | `templates/image-classification.py` | Cat/dog, plant disease, medical imaging |
| **Text Generation** | `templates/text-generation.py` | Chatbots, content generation, summarization |
| **Object Detection** | `templates/object-detection.py` | People counting, defect detection, autonomous driving |
| **Recommendation** | `templates/recommendation-system.py` | Product recommendations, content recommendations |

## How to Use

### Step 1: Load the Skill

In AutoPilot, load the skill:
```
/skill ml-engineer
```

Or say:
```
Use the ml-engineer skill to build a sentiment analysis app
```

### Step 2: Describe Your Request

Tell the system what you want to build:
- "Build a sentiment analysis app that classifies customer reviews"
- "Create an image classifier for plant diseases"
- "Make a recommendation engine for e-commerce products"
- "Build a chatbot that answers questions about my documentation"

### Step 3: Let the System Work

The system will:
1. Analyze your request
2. Select the best algorithm and model
3. Choose the appropriate template
4. Implement the backend and frontend
5. Test and verify the application
6. Provide deployment instructions

## Templates

### Backend Templates

| File | Use Case | Framework |
|---|---|---|
| `templates/image-classification.py` | Image classification | PyTorch + FastAPI |
| `templates/text-generation.py` | Text generation | HuggingFace + FastAPI |
| `templates/recommendation-system.py` | Recommendations | Sentence Transformers + FastAPI |
| `templates/object-detection.py` | Object detection | YOLO + FastAPI |

### Frontend Templates

| File | Framework | Features |
|---|---|---|
| `templates/App.jsx` | React | Multi-type support, file upload, history |

## Customization

### Changing the Model

In the backend templates, change the model by modifying the `MODEL_NAME` variable:

```python
# For text generation
MODEL_NAME = "llama-3.2-1b"  # or "mistral-7b", "gpt2", etc.

# For image classification
model = models.resnet50(pretrained=True)  # or efficientnet, vit, etc.

# For object detection
model = YOLO("yolov8n.pt")  # or yolov8s.pt, yolov8m.pt, etc.
```

### Changing the Frontend

The React template supports all app types. To customize:
1. Modify the `App.css` for styling
2. Add new components for specific features
3. Update the API endpoints in the configuration

## Deployment

### Docker Deployment

```bash
# Build and run
docker-compose up --build

# Or run individually
docker build -t ml-backend ./backend
docker build -t ml-frontend ./frontend
docker run -p 8000:8000 ml-backend
docker run -p 3000:3000 ml-frontend
```

### Cloud Deployment

**AWS:**
- Backend: ECS/Fargate or EC2
- Frontend: S3 + CloudFront
- Model: S3 + SageMaker

**GCP:**
- Backend: Cloud Run
- Frontend: Firebase Hosting
- Model: Vertex AI

**Azure:**
- Backend: Container Instances
- Frontend: Azure Static Web Apps
- Model: Azure ML

## Performance Optimization

### Model Optimization

```python
# Quantization
model = torch.quantization.quantize_dynamic(model, {torch.nn.Linear}, dtype=torch.qint8)

# ONNX export
torch.onnx.export(model, dummy_input, "model.onnx", opset_version=11)

# Distillation
# Use smaller model trained to mimic larger model
```

### API Optimization

```python
# Caching
from functools import lru_cache

@lru_cache(maxsize=1000)
def predict(text):
    return model(text)

# Async processing
@app.post("/predict")
async def predict(request: PredictionRequest):
    # Use background tasks for slow operations
    return {"status": "processing", "task_id": task_id}
```

## Monitoring

### Metrics to Track

- **Latency**: Prediction time per request
- **Throughput**: Requests per second
- **Accuracy**: Prediction quality over time
- **Error rate**: Failed predictions
- **Resource usage**: CPU/GPU/memory

### Implementation

```python
from prometheus_client import Counter, Histogram

PREDICTION_COUNT = Counter('predictions_total', 'Total predictions')
PREDICTION_LATENCY = Histogram('prediction_latency_seconds', 'Prediction latency')

@app.post("/predict")
async def predict(request: PredictionRequest):
    start_time = time.time()
    # ... prediction logic
    PREDICTION_COUNT.inc()
    PREDICTION_LATENCY.observe(time.time() - start_time)
    return result
```

## Troubleshooting

### Common Issues

| Issue | Solution |
|---|---|
| CUDA out of memory | Reduce batch size, use smaller model, quantize |
| Model not found | Check model path, verify download |
| API timeout | Optimize model, add caching, use async |
| Import error | Install dependencies, check requirements.txt |

### Debug Mode

```bash
# Enable debug logging
export LOG_LEVEL=debug

# Run with verbose output
uvicorn main:app --log-level debug --reload
```

## Contributing

To add new templates:
1. Create a new template file in `templates/`
2. Update the SKILL.md with the new template
3. Test the template with sample requests
4. Submit a pull request

## License

MIT

## Support

For issues or questions:
- Check the troubleshooting section
- Review the template documentation
- Open an issue on GitHub
