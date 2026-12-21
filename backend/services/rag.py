from fastembed import TextEmbedding

_model = TextEmbedding("BAAI/bge-small-en-v1.5")

def embed(texts: list[str]) -> list[list[float]]:
    return [v.tolist() for v in _model.embed(texts)]


def embed_query(question: str) -> list[float]:
    return next(iter(_model.query_embed(question))).tolist()


def chunk_file(path: str, text: str, size: int = 40, overlap: int = 5) -> list[dict]:
    """Cut a file into pieces of 40 lines that overlap by 5, remembering the line numbers."""
    lines = text.splitlines()
    chunks = []
    
    for start in range(0, len(lines), size - overlap):
        part = lines[start:start + size]
        if "".join(part).strip():
            chunks.append({"path": path, "start_line": start + 1, "end_line": start + len(part), "content": "\n".join(part)})
        if start + size >= len(lines):
            break

    return chunks

