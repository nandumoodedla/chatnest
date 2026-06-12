from fastapi import FastAPI

from app.routers.users import router as users_router
from app.routers.chats import router as chats_router
from app.routers.messages import router as messages_router
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(
    title="ChatNest API"
)
import os

FRONTEND_URL = os.getenv("FRONTEND_URL")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        FRONTEND_URL,
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(users_router)
app.include_router(chats_router)
app.include_router(messages_router)

@app.get("/")
def root():
    return {
        "message": "ChatNest API Running"
    }

from app.websocket.chat_socket import (
    router as websocket_router
)

app.include_router(
    websocket_router
)