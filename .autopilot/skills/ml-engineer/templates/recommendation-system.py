"""
Recommendation System App - Backend Template
Use this template for recommendation tasks (e.g., product recommendations, content recommendations)
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import pandas as pd
from typing import List, Optional
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import pickle
import os

app = FastAPI(title="Recommendation API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
TOP_K = 10

# Load models and data
embedding_model = None
item_embeddings = None
items_df = None

def get_embedding_model():
    global embedding_model
    if embedding_model is None:
        embedding_model = SentenceTransformer(EMBEDDING_MODEL)
    return embedding_model

def load_items():
    global item_embeddings, items_df
    if items_df is None:
        # Option 1: Load from CSV
        # items_df = pd.read_csv("data/items.csv")
        
        # Option 2: Load from database
        # items_df = pd.read_sql("SELECT * FROM items", connection)
        
        # Option 3: Load from pickle
        # with open("data/items.pkl", "rb") as f:
        #     items_df = pickle.load(f)
        
        # Option 4: Use sample data
        items_df = pd.DataFrame({
            "id": range(100),
            "title": [f"Item {i}" for i in range(100)],
            "description": [f"This is item {i} with some features" for i in range(100)],
            "category": [f"category_{i % 10}" for i in range(100)]
        })
        
        # Create embeddings
        model = get_embedding_model()
        texts = items_df["description"].tolist()
        item_embeddings = model.encode(texts, show_progress_bar=True)
        
        # Save embeddings for faster loading
        # np.save("data/item_embeddings.npy", item_embeddings)
    
    return items_df, item_embeddings

class RecommendationRequest(BaseModel):
    user_id: Optional[str] = None
    item_id: Optional[int] = None
    query: Optional[str] = None
    category: Optional[str] = None
    top_k: Optional[int] = TOP_K

class RecommendationResponse(BaseModel):
    recommendations: List[dict]
    query: Optional[str] = None

class SimilarItemsRequest(BaseModel):
    item_id: int
    top_k: Optional[int] = TOP_K

class SearchRequest(BaseModel):
    query: str
    top_k: Optional[int] = TOP_K

@app.get("/health")
async def health():
    return {"status": "healthy", "items_loaded": items_df is not None}

@app.post("/recommend", response_model=RecommendationResponse)
async def recommend(request: RecommendationRequest):
    try:
        items_df, embeddings = load_items()
        model = get_embedding_model()
        
        if request.query:
            # Content-based recommendation from query
            query_embedding = model.encode([request.query])
            similarities = cosine_similarity(query_embedding, embeddings)[0]
            
            # Get top-k similar items
            top_indices = np.argsort(similarities)[::-1][:request.top_k]
            
            recommendations = []
            for idx in top_indices:
                recommendations.append({
                    "item_id": int(items_df.iloc[idx]["id"]),
                    "title": items_df.iloc[idx]["title"],
                    "description": items_df.iloc[idx]["description"],
                    "score": float(similarities[idx]),
                    "category": items_df.iloc[idx]["category"]
                })
            
            return RecommendationResponse(
                recommendations=recommendations,
                query=request.query
            )
        
        elif request.item_id:
            # Similar items recommendation
            if request.item_id >= len(items_df):
                raise HTTPException(status_code=400, detail="Item not found")
            
            item_embedding = embeddings[request.item_id:request.item_id+1]
            similarities = cosine_similarity(item_embedding, embeddings)[0]
            
            # Exclude the item itself
            similarities[request.item_id] = -1
            
            top_indices = np.argsort(similarities)[::-1][:request.top_k]
            
            recommendations = []
            for idx in top_indices:
                recommendations.append({
                    "item_id": int(items_df.iloc[idx]["id"]),
                    "title": items_df.iloc[idx]["title"],
                    "description": items_df.iloc[idx]["description"],
                    "score": float(similarities[idx]),
                    "category": items_df.iloc[idx]["category"]
                })
            
            return RecommendationResponse(recommendations=recommendations)
        
        elif request.category:
            # Category-based recommendation
            category_items = items_df[items_df["category"] == request.category]
            if len(category_items) == 0:
                raise HTTPException(status_code=400, detail="No items in category")
            
            # Random sample from category
            sample_items = category_items.sample(min(request.top_k, len(category_items)))
            
            recommendations = []
            for _, item in sample_items.iterrows():
                recommendations.append({
                    "item_id": int(item["id"]),
                    "title": item["title"],
                    "description": item["description"],
                    "score": 1.0,  # All items in category have same score
                    "category": item["category"]
                })
            
            return RecommendationResponse(recommendations=recommendations)
        
        else:
            # Popular items (default)
            recommendations = []
            for _, item in items_df.head(request.top_k).iterrows():
                recommendations.append({
                    "item_id": int(item["id"]),
                    "title": item["title"],
                    "description": item["description"],
                    "score": 1.0,
                    "category": item["category"]
                })
            
            return RecommendationResponse(recommendations=recommendations)
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Recommendation failed: {str(e)}")

@app.post("/similar", response_model=RecommendationResponse)
async def similar_items(request: SimilarItemsRequest):
    try:
        items_df, embeddings = load_items()
        
        if request.item_id >= len(items_df):
            raise HTTPException(status_code=400, detail="Item not found")
        
        item_embedding = embeddings[request.item_id:request.item_id+1]
        similarities = cosine_similarity(item_embedding, embeddings)[0]
        
        # Exclude the item itself
        similarities[request.item_id] = -1
        
        top_indices = np.argsort(similarities)[::-1][:request.top_k]
        
        recommendations = []
        for idx in top_indices:
            recommendations.append({
                "item_id": int(items_df.iloc[idx]["id"]),
                "title": items_df.iloc[idx]["title"],
                "description": items_df.iloc[idx]["description"],
                "score": float(similarities[idx]),
                "category": items_df.iloc[idx]["category"]
            })
        
        return RecommendationResponse(recommendations=recommendations)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Similar items failed: {str(e)}")

@app.post("/search", response_model=RecommendationResponse)
async def search(request: SearchRequest):
    try:
        items_df, embeddings = load_items()
        model = get_embedding_model()
        
        query_embedding = model.encode([request.query])
        similarities = cosine_similarity(query_embedding, embeddings)[0]
        
        top_indices = np.argsort(similarities)[::-1][:request.top_k]
        
        recommendations = []
        for idx in top_indices:
            recommendations.append({
                "item_id": int(items_df.iloc[idx]["id"]),
                "title": items_df.iloc[idx]["title"],
                "description": items_df.iloc[idx]["description"],
                "score": float(similarities[idx]),
                "category": items_df.iloc[idx]["category"]
            })
        
        return RecommendationResponse(
            recommendations=recommendations,
            query=request.query
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Search failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
