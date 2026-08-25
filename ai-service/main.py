from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import time

app = FastAPI(
    title="AI Learning Platform - Python AI Microservice",
    description="FastAPI service for AI Tutor Chatbot, Recommendations, Quiz Generation, Summarization, Learning Path generation, and Performance Analysis",
    version="1.0.0"
)

# Enable CORS for Spring Boot & React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "status": "ONLINE",
        "service": "AI Microservice",
        "timestamp": time.time()
    }

@app.get("/health")
def health_check():
    return {
        "status": "UP",
        "service": "Python FastAPI AI Engine",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
