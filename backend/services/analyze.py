import json
import re

from services import architecture

SKIP_DIRS = {"node_modules", "venv", ".venv", ".git", "dist", ".next", "__pycache__"}
ROUTE_PATTERN = re.compile(r"@\w+\.(?:get|post|put|patch|delete)\(")

CODE_EXT = (".py", ".js", ".jsx", ".ts", ".tsx", ".java")
TEST_PATTERN = re.compile(r"(^|/)(tests?|__tests__)/|(^|/)test_[^/]*$|_test\.py$|\.(test|spec)\.[jt]sx?$")
TARGET_RATIO = 0.3   # 1 test file per ~3 source files = 100%
PENALTY = {"high": 25, "medium": 10, "low": 3}

def clean(paths: list[str]) -> list[str]:
    """Drop files inside folders we don't care about."""
    return [p for p in paths if not SKIP_DIRS & set(p.split("/"))]


def dependency_files(paths: list[str]) -> list[str]:
    return [p for p in paths if p.endswith(("requirements.txt", "package.json"))][:5]


def route_files(paths: list[str]) -> list[str]:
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
            continue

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


def analyze_documentation(paths: list[str], readme: str | None) -> tuple[int, list[dict]]:
    score, findings = 0, []

    if readme is None:
        findings.append({"level": "low", "title": "No README", "evidence": "No README.md in the repository root"})
    else:
        score += 40
        if len(readme) >= 500:
            score += 30
        else:
            findings.append({"level": "low", "title": "README is very short", "evidence": f"README.md has {len(readme)} characters"})

    if any(p.endswith(".env.example") for p in paths):
        score += 30
    else:
        findings.append({"level": "low", "title": "No .env.example", "evidence": "Environment variables are not documented"})

    return score, findings


def analyze_tests(paths: list[str]) -> tuple[int | None, list[dict]]:
    code = [p for p in paths if p.endswith(CODE_EXT)]
    tests = [p for p in code if TEST_PATTERN.search(p)]
    source = len(code) - len(tests)
    if source == 0:
        return None, []

    score = min(100, round(100 * len(tests) / source / TARGET_RATIO))
    evidence = f"{len(tests)} test files for {source} source files"

    findings = []
    if not tests:
        findings.append({"level": "medium", "title": "No tests found", "evidence": evidence})
    elif score < 50:
        findings.append({"level": "low", "title": "Few tests", "evidence": evidence})
    return score, findings


def analyze_architecture(paths: list[str]) -> tuple[int | None, list[dict]]:
    groups = architecture.group_by_layer(paths)
    if not groups["API"]:
        return None, []

    hints = {"Services": "services/", "Database": "models/ or database/"}
    missing = [name for name in hints if not groups[name]]
    findings = [
        {"level": "low", "title": f"No {name.lower()} layer",
         "evidence": f"{len(groups['API'])} API files, but no files in {hints[name]}"}
        for name in missing
    ]
    return round(100 * (3 - len(missing)) / 3), findings


def analyze_security(findings: list[dict] | None) -> int | None:
    if findings is None:   # security checks have not run, so show no score instead of a fake 100
        return None
    return max(0, 100 - sum(PENALTY.get(f["level"], 0) for f in findings))

