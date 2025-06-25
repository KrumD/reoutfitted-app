from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api import clothing_item
from app.core.db import init_db
import os
from fastapi.staticfiles import StaticFiles




app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/media", StaticFiles(directory="media"), name="media")
app.include_router(clothing_item.router)

@app.on_event("startup")
def on_startup():
    init_db()

@app.get("/ping")
def ping():
    return {"message": "pong"}
MEDIA_DIR = "media"
os.makedirs(MEDIA_DIR, exist_ok=True)   # ← erstellt Ordner, falls nicht vorhanden
app.mount("/media", StaticFiles(directory=MEDIA_DIR), name="media")