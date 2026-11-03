from schemas.pull_requests import AIFinding

SKIP = ("package-lock.json", "yarn.lock", "pnpm-lock.yaml", ".min.js", ".svg", ".png", ".jpg", ".webp", ".jpeg")
MAX_FILES = 8
MAX_PATCH = 4000


def pick_files(files: list[dict]) -> tuple[list[dict], str | None]:
    """Keep reviewable files (they have a text diff), cap the count and size."""
    reviewable = [f for f in files if f.get("patch") and not f["filename"].endswith(SKIP)]
    chosen = [{**f, "patch": f["patch"][:MAX_PATCH]} for f in reviewable[:MAX_FILES]]
    note = f"Reviewed {len(chosen)} of {len(files)} changed files" if len(chosen) < len(files) else None
    return chosen, note


def verified(findings: list[AIFinding], files: list[dict]) -> list[dict]:
    """Keep only findings whose quote really appears in that file's diff."""
    patches = {f["filename"]: f["patch"] for f in files}
    result = []
    for f in findings:
        quote = f.quote.strip()
        if quote and quote in patches.get(f.file, ""):
            result.append({"level": f.level, "title": f.title, "evidence": f"{f.file}: {quote}"})
    return result

