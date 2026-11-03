import os
import httpx
from dotenv import load_dotenv
from fastapi import HTTPException, status

load_dotenv()

API = os.getenv("GITHUB_API")

def _get(url: str, raw: bool = False):
    headers = {"Accept": "application/vnd.github.raw+json" if raw else "application/vnd.github+json"}
    token = os.getenv("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"

    res = httpx.get(url, headers=headers, timeout=15)
    if res.status_code == 404:
        return None
    if res.status_code in (403, 429):
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="GitHub rate limit reached. Try again later.")
    res.raise_for_status()
    
    return res


def get_file_paths(owner: str, name: str) -> list[str]:
    repo = _get(f"{API}/repos/{owner}/{name}")
    if repo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Repository not found on GitHub (is it private?)")

    branch = repo.json()["default_branch"]
    tree = _get(f"{API}/repos/{owner}/{name}/git/trees/{branch}?recursive=1")
    
    return [item["path"] for item in tree.json()["tree"] if item["type"] == "blob"]


def get_files(owner: str, name: str, paths: list[str]) -> dict[str, str]:
    """Download the text of the given files. Returns {path: text}."""
    files = {}
    for path in paths:
        res = _get(f"{API}/repos/{owner}/{name}/contents/{path}", raw=True)
        if res:
            files[path] = res.text
            
    return files

def list_pull_requests(owner: str, name: str) -> list[dict]:
    res = _get(f"{API}/repos/{owner}/{name}/pulls?state=open&per_page=10")
    if res is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Repository not found on GitHub (is it private?)")
    return [{"number": p["number"], "title": p["title"], "author": p["user"]["login"]} for p in res.json()]


def get_pull_request(owner: str, name: str, number: int) -> tuple[str, list[dict]]:
    """Returns (title, changed files). Each file has filename and patch (the diff)."""
    pr = _get(f"{API}/repos/{owner}/{name}/pulls/{number}")
    if pr is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Pull request not found")
    files = _get(f"{API}/repos/{owner}/{name}/pulls/{number}/files?per_page=100")
    return pr.json()["title"], files.json()

