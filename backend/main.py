import os
from dotenv import load_dotenv

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware

from routers import (
    credentials,
    settings,
    repositories,
    reports,
    explain,
    tests,
    debug,
    docs,
    forgot_password,
    verify_email,
    architecture,
    pull_requests,
    share,
    oauth,
    index_chunk,
    ask_chunks
)

load_dotenv()

FRONTEND_URL = os.getenv("FRONTEND_URL", "")
VERCEL_URL = os.getenv("VERCEL_URL", "")
GITHUB_API = os.getenv("GITHUB_API", "")
SESSION_SECRET = os.getenv("OAUTH_SESSION_SECRET", "")

app = FastAPI(
    title="Repolens AI",
    description="A tool to analyze and visualize GitHub repositories using AI.",
    version="1.0.0"
)

allowed_origins = [
    origin.strip().rstrip("/")
    for origin in [FRONTEND_URL, VERCEL_URL, GITHUB_API]
    if origin and origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    SessionMiddleware,
    secret_key=SESSION_SECRET
)

app.include_router(credentials.router)
app.include_router(settings.router)
app.include_router(repositories.router)
app.include_router(reports.router)
app.include_router(explain.router)
app.include_router(tests.router)
app.include_router(debug.router)
app.include_router(docs.router)
app.include_router(forgot_password.router)
app.include_router(verify_email.router)
app.include_router(architecture.router)
app.include_router(pull_requests.router)
app.include_router(oauth.router)
app.include_router(share.router)
app.include_router(index_chunk.router)
app.include_router(ask_chunks.router)


@app.get("/")
def root():
    return {"message": "FastAPI server is running"}
