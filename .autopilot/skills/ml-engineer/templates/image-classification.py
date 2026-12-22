"""
Image Classification App - Backend Template
Use this template for image classification tasks (e.g., cat/dog, plant disease, medical imaging)
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
from torchvision import transforms, models
from PIL import Image
import io
import numpy as np
from typing import List, Optional

app = FastAPI(title="Image Classification API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Image preprocessing
transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

# Load model
model = None
class_names = None  # ["cat", "dog", "bird", ...]

def get_model():
    global model, class_names
    if model is None:
        # Option 1: Use pre-trained model with custom classifier
        model = models.resnet50(pretrained=True)
        num_ftrs = model.fc.in_features
        
        # Option 2: Load your custom trained model
        # model.load_state_dict(torch.load("models/custom_model.pth"))
        
        # Option 3: Use HuggingFace
        # from transformers import pipeline
        # model = pipeline("image-classification", model="google/vit-base-patch16-224")
        
        model.eval()
        class_names = ["class_0", "class_1", "class_2"]  # Replace with your classes
    return model

class PredictionResponse(BaseModel):
    prediction: str
    confidence: float
    all_predictions: Optional[List[dict]] = None

@app.get("/health")
async def health():
    return {"status": "healthy", "model_loaded": model is not None}

@app.post("/predict", response_model=PredictionResponse)
async def predict(file: UploadFile = File(...)):
    try:
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        
        # Preprocess
        input_tensor = transform(image).unsqueeze(0)
        
        # Predict
        m = get_model()
        with torch.no_grad():
            outputs = m(input_tensor)
            probabilities = torch.nn.functional.softmax(outputs[0], dim=0)
            
        # Get top prediction
        confidence, predicted_idx = torch.max(probabilities, 0)
        prediction = class_names[predicted_idx.item()]
        
        # Get all predictions
        all_probs = probabilities.numpy()
        all_predictions = [
            {"class": class_names[i], "confidence": float(prob)}
            for i, prob in enumerate(all_probs)
            if prob > 0.01  # Only show predictions > 1%
        ]
        all_predictions.sort(key=lambda x: x["confidence"], reverse=True)
        
        return PredictionResponse(
            prediction=prediction,
            confidence=float(confidence),
            all_predictions=all_predictions
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Prediction failed: {str(e)}")

@app.post("/predict/batch")
async def predict_batch(files: List[UploadFile] = File(...)):
    results = []
    for file in files:
        try:
            contents = await file.read()
            image = Image.open(io.BytesIO(contents)).convert("RGB")
            input_tensor = transform(image).unsqueeze(0)
            
            m = get_model()
            with torch.no_grad():
                outputs = m(input_tensor)
                probabilities = torch.nn.functional.softmax(outputs[0], dim=0)
            
            confidence, predicted_idx = torch.max(probabilities, 0)
            results.append({
                "filename": file.filename,
                "prediction": class_names[predicted_idx.item()],
                "confidence": float(confidence)
            })
        except Exception as e:
            results.append({
                "filename": file.filename,
                "error": str(e)
            })
    
    return {"results": results}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
