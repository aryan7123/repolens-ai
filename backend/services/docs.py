# Files that name a project's dependencies, by technology
DEPENDENCY_FILES = {
    "package.json",                                   # React, Next.js, Node
    "requirements.txt", "pyproject.toml",             # Python
    "pom.xml", "build.gradle",                        # Java
}

# Files where an app starts or is configured
ENTRY_FILES = {
    "main.py", "app.py", "manage.py",                 # FastAPI, Flask, Django
    "layout.tsx", "page.tsx",                         # Next.js
    "next.config.js", "next.config.mjs", "next.config.ts",
    "App.jsx", "App.tsx", "main.jsx", "main.tsx",     # React
    "Application.java",                               # Java (Spring Boot)
}

DOCKER_FILES = {"Dockerfile", "docker-compose.yml", "docker-compose.yaml"}

# Files that list environment variables (never the real .env)
ENV_FILES = {
    ".env.example", ".env.sample", ".env.local.example",
    "config.py", "settings.py",                       # Python
    "application.properties", "application.yml", "application.yaml",   # Java
}

FILES_FOR = {
    "README": {"README.md"} | DEPENDENCY_FILES | ENTRY_FILES,
    "Architecture": DEPENDENCY_FILES | ENTRY_FILES | DOCKER_FILES,
    "Setup": DEPENDENCY_FILES | DOCKER_FILES | {".env.example", ".env.sample"},
    "Environment variables": ENV_FILES,
}

API_FOLDERS = ("app/api/", "src/app/api/", "pages/api/", "src/pages/api/")


def _name(path: str) -> str:
    """File name only. Any *Application.java counts as Application.java."""
    name = path.split("/")[-1]
    return "Application.java" if name.endswith("Application.java") else name


def _is_api_file(path: str) -> bool:
    name = _name(path)
    if name.endswith(".py"):                          
        return "route" in path or name in ("main.py", "app.py")
    if name.endswith("Controller.java"):              
        return True
    return path.startswith(API_FOLDERS)               


def pick_files(paths: list[str], doc_type: str) -> list[str]:
    if doc_type == "API docs":
        matches = [p for p in paths if _is_api_file(p)]
    else:
        matches = [p for p in paths if _name(p) in FILES_FOR[doc_type]]

    return sorted(matches, key=lambda p: p.count("/"))[:8]
