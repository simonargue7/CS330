"""
fast jokes api

@author:
@version: 2026.11
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .logic import Joker
from .routes import router

app = FastAPI()
app.include_router(router)

origins = [
    "http://localhost",
    "http://localhost:8080",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://[::]:8000",
    "https://simonargue7.github.io",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Joker.init_dataset()

# TODO: Include the router
# TODO: Add CORS middleware
# TODO: Initialize the dataset
