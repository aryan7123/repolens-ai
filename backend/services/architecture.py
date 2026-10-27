import re

LAYER_ORDER = ["Frontend", "API", "Services", "Database"]

# A file belongs to a layer if one of its folders has one of these names
FOLDERS = {
    "Database": {"models", "model", "entities", "migrations", "alembic", "database", "db"},
    "Services": {"services", "service"},
    "API": {"routers", "routes", "controllers", "api"},
    "Frontend": {"components", "pages", "views", "hooks"},
}
FRONTEND_EXT = (".tsx", ".jsx", ".vue", ".svelte")

# Matches db.scalar(, session.query(, prisma.user. and similar direct database calls
DB_CALL = re.compile(r"\b(db|session)\.(scalars?|execute|query|add|commit)\(|prisma\.\w+\.")


def layer_of(path: str) -> str | None:
    folders = set(path.lower().split("/")[:-1])
    for layer in ("Database", "Services", "API", "Frontend"):   # first match wins
        if folders & FOLDERS[layer]:
            return layer
    return "Frontend" if path.endswith(FRONTEND_EXT) else None


def group_by_layer(paths: list[str]) -> dict[str, list[str]]:
    groups = {name: [] for name in LAYER_ORDER}
    for path in paths:
        layer = layer_of(path)
        if layer:
            groups[layer].append(path)
    return groups


def build_layers(groups: dict[str, list[str]]) -> list[dict]:
    return [{"name": n, "detail": f"{len(groups[n])} files"} for n in LAYER_ORDER if groups[n]]


def find_bottlenecks(groups: dict[str, list[str]], api_texts: dict[str, str]) -> list[dict]:
    found = []
    if not groups["API"]:
        return found

    direct = [path for path, text in api_texts.items() if DB_CALL.search(text)]
    if direct:
        found.append({
            "title": "Route handlers query the database directly",
            "evidence": f"{len(direct)} of {len(api_texts)} API files checked call the database (e.g. {direct[0]})",
        })

    if not groups["Services"]:
        found.append({
            "title": "No services layer",
            "evidence": f"{len(groups['API'])} API files and 0 files in a services folder",
        })
    return found
