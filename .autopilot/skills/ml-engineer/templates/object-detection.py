"""
Object Detection App - Backend Template
Use this template for object detection tasks (e.g., people counting, defect detection, autonomous driving)
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
import numpy as np
from PIL import Image
import io
from typing import List, Optional
import cv2

app = FastAPI(title="Object Detection API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model
model = None

def get_model():
    global model
    if model is None:
        # Option 1: Use YOLOv8
        # from ultralytics import YOLO
        # model = YOLO("yolov8n.pt")
        
        # Option 2: Use TorchVision
        model = torch.hub.load('ultralytics/yolov5', 'yolov5s', pretrained=True)
        
        # Option 3: Use HuggingFace
        # from transformers import pipeline
        # model = pipeline("object-detection", model="facebook/detr-resnet-50")
    return model

class Detection(BaseModel):
    class_name: str
    confidence: float
    bbox: List[float]  # [x1, y1, x2, y2]

class DetectionResponse(BaseModel):
    detections: List[Detection]
    image_width: int
    image_height: int
    num_detections: int

class CountRequest(BaseModel):
    target_class: Optional[str] = "person"

class CountResponse(BaseModel):
    count: int
    class_name: str
    detections: List[Detection]

@app.get("/health")
async def health():
    return {"status": "healthy", "model_loaded": model is not None}

@app.post("/detect", response_model=DetectionResponse)
async def detect(file: UploadFile = File(...)):
    try:
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        width, height = image.size
        
        # Run detection
        m = get_model()
        
        # Option 1: YOLO
        results = m(image)
        detections = []
        for det in results.xyxy[0]:
            x1, y1, x2, y2, conf, cls = det.tolist()
            detections.append(Detection(
                class_name=m.names[int(cls)],
                confidence=float(conf),
                bbox=[float(x1), float(y1), float(x2), float(y2)]
            ))
        
        # Option 2: TorchVision
        # transform = transforms.Compose([transforms.ToTensor()])
        # input_tensor = transform(image).unsqueeze(0)
        # with torch.no_grad():
        #     predictions = m(input_tensor)
        
        # Option 3: HuggingFace
        # results = model(image)
        # detections = [
        #     Detection(
        #         class_name=det["label"],
        #         confidence=det["score"],
        #         bbox=[det["box"]["xmin"], det["box"]["ymin"], det["box"]["xmax"], det["box"]["ymax"]]
        #     )
        #     for det in results
        # ]
        
        return DetectionResponse(
            detections=detections,
            image_width=width,
            image_height=height,
            num_detections=len(detections)
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Detection failed: {str(e)}")

@app.post("/count", response_model=CountResponse)
async def count_objects(file: UploadFile = File(...), request: CountRequest = None):
    try:
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        
        # Run detection
        m = get_model()
        results = m(image)
        
        # Filter by target class
        detections = []
        for det in results.xyxy[0]:
            x1, y1, x2, y2, conf, cls = det.tolist()
            class_name = m.names[int(cls)]
            
            if request and request.target_class and class_name != request.target_class:
                continue
            
            detections.append(Detection(
                class_name=class_name,
                confidence=float(conf),
                bbox=[float(x1), float(y1), float(x2), float(y2)]
            ))
        
        return CountResponse(
            count=len(detections),
            class_name=request.target_class if request else "all",
            detections=detections
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Counting failed: {str(e)}")

@app.post("/detect/video")
async def detect_video(file: UploadFile = File(...), frame_interval: int = 30):
    try:
        # Read video file
        contents = await file.read()
        
        # Save to temporary file
        with open("temp_video.mp4", "wb") as f:
            f.write(contents)
        
        # Process video
        cap = cv2.VideoCapture("temp_video.mp4")
        m = get_model()
        
        all_detections = []
        frame_count = 0
        
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break
            
            if frame_count % frame_interval == 0:
                # Convert frame to PIL Image
                frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                image = Image.fromarray(frame_rgb)
                
                # Run detection
                results = m(image)
                
                frame_detections = []
                for det in results.xyxy[0]:
                    x1, y1, x2, y2, conf, cls = det.tolist()
                    frame_detections.append({
                        "frame": frame_count,
                        "class_name": m.names[int(cls)],
                        "confidence": float(conf),
                        "bbox": [float(x1), float(y1), float(x2), float(y2)]
                    })
                
                all_detections.extend(frame_detections)
            
            frame_count += 1
        
        cap.release()
        
        # Clean up
        import os
        os.remove("temp_video.mp4")
        
        return {
            "total_frames": frame_count,
            "frames_processed": frame_count // frame_interval,
            "total_detections": len(all_detections),
            "detections": all_detections
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Video detection failed: {str(e)}")

@app.get("/classes")
async def get_classes():
    try:
        m = get_model()
        return {"classes": list(m.names.values())}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to get classes: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
