import json
import re

SKIP_DIRS = {"node_modules", "venv", ".venv", ".git", "dist", ".next", "__pycache__"}
ROUTE_PATTERN = re.compile(r"@\w+\.(?:get|post|put|patch|delete)\(")

def clean(paths: list[str]) -> list[str]:
    """Drop files inside folders we don't care about."""
    return [p for p in paths if not SKIP_DIRS & set(p.split("/"))]


def dependency_files(paths: list[str]) -> list[str]:
    return [p for p in paths if p.endswith(("requirements.txt", "package.json"))][:5]


def route_files(paths: list[str]) -> list[str]:
    # Keep this small to stay within GitHub's rate limit
    return [p for p in paths if p.endswith(".py") and ("route" in p or p.endswith(("main.py", "app.py")))][:10]


def count_routes(files: dict[str, str]) -> int:
    return sum(len(ROUTE_PATTERN.findall(text)) for text in files.values())


def _requirements(text: str) -> list[tuple[str, bool]]:
    """Returns (package name, is_pinned). Pinned means 'name==1.2.3'."""
    deps = []
    for line in text.splitlines():
        line = line.strip()
        if line and not line.startswith(("#", "-")):
            deps.append((re.split(r"[=<>~!\[; ]", line)[0], "==" in line))
    return deps


def _package_json(text: str) -> list[tuple[str, bool]]:
    """Only '*' and 'latest' count as loose; ^ and ~ are normal in npm."""
    data = json.loads(text)
    deps = {**data.get("dependencies", {}), **data.get("devDependencies", {})}
    return [(name, version not in ("*", "latest")) for name, version in deps.items()]


def analyze_dependencies(files: dict[str, str]) -> tuple[int | None, list[dict]]:
    """Returns (score, findings). Score = percent of dependencies that are pinned."""
    total, pinned, findings = 0, 0, []

    for path, text in files.items():
        try:
            deps = _requirements(text) if path.endswith("requirements.txt") else _package_json(text)
        except ValueError:
            continue  # broken package.json, skip it

        loose = [name for name, ok in deps if not ok]
        total += len(deps)
        pinned += len(deps) - len(loose)

        if loose:
            findings.append({
                "level": "low",
                "title": "Unpinned dependencies",
                "evidence": f"{path}: {len(loose)} of {len(deps)} not pinned (e.g. {', '.join(loose[:3])})",
            })

    if total == 0:
        return None, [{"level": "low", "title": "No dependency file found",
                       "evidence": "Looked for requirements.txt and package.json"}]
    if not findings:
        findings.append({"level": "good", "title": "All dependencies are pinned",
                         "evidence": f"{total} dependencies checked"})

    return round(100 * pinned / total), findings
