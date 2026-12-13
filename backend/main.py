from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import random
from datetime import datetime

app = FastAPI(title="AgroAI API")

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Models ---

class SoilData(BaseModel):
    name: str
    moisture: float
    ph: float
    temp: float

class Task(BaseModel):
    id: int
    title: str
    sector: str
    time: str
    urgent: bool

class FarmStats(BaseModel):
    moisture: str
    temp: str
    humidity: str
    active_alerts: int

# --- Mock Data ---

MOCK_SOIL_DATA = [
    {"name": "Mon", "moisture": 45, "ph": 6.5, "temp": 22},
    {"name": "Tue", "moisture": 42, "ph": 6.4, "temp": 23},
    {"name": "Wed", "moisture": 38, "ph": 6.5, "temp": 24},
    {"name": "Thu", "moisture": 55, "ph": 6.6, "temp": 21},
    {"name": "Fri", "moisture": 50, "ph": 6.5, "temp": 22},
    {"name": "Sat", "moisture": 48, "ph": 6.4, "temp": 23},
    {"name": "Sun", "moisture": 44, "ph": 6.5, "temp": 22},
]

MOCK_TASKS = [
    {"id": 1, "title": "Irrigation Needed", "sector": "Sector B (Corn)", "time": "Today, 6:00 PM", "urgent": True},
    {"id": 2, "title": "Nitrogen Application", "sector": "Sector A (Wheat)", "time": "Tomorrow, Morning", "urgent": False},
    {"id": 3, "title": "Pest Inspection", "sector": "Sector D (Soybeans)", "time": "Saturday", "urgent": False},
]

# --- Endpoints ---

@app.get("/")
async def root():
    return {"message": "Welcome to AgroAI API"}

@app.get("/stats", response_model=FarmStats)
async def get_stats():
    return {
        "moisture": "44%",
        "temp": "22.4°C",
        "humidity": "62%",
        "active_alerts": 2
    }

@app.get("/soil-history", response_model=List[SoilData])
async def get_soil_history():
    return MOCK_SOIL_DATA

@app.get("/tasks", response_model=List[Task])
async def get_tasks():
    return MOCK_TASKS

@app.post("/analyze-crop")
async def analyze_crop(file: UploadFile = File(...)):
    # Simulate AI processing time
    # In a real app, you'd process the image here
    findings = [
        "Healthy crop detected. No immediate action required.",
        "Early signs of Leaf Rust detected in the lower leaves. Consider targeted fungicide application.",
        "Possible nitrogen deficiency. Recommend soil testing in this sector.",
        "Detected Aphid activity. Monitor closely for next 48 hours."
    ]
    return {
        "filename": file.filename,
        "analysis_date": datetime.now().isoformat(),
        "result": random.choice(findings),
        "confidence": round(random.uniform(0.85, 0.98), 2)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
