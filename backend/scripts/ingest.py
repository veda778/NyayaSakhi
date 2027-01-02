"""Load backend/data/laws.json into pgvector.

Run from the backend folder:  python -m scripts.ingest
Run it again whenever laws.json changes.
"""
import json
import time

from sqlalchemy import text

from app.core.database import engine
from app.core.llm import EMBED_DIM, embed
from app.features.assistant.rag import LAWS, document_text


def main() -> None:
    if engine.dialect.name != "postgresql":
        raise SystemExit("DATABASE_URL is not a Postgres link. The chat will use keyword search instead.")
    rows = []
    for number, law in enumerate(LAWS, 1):
        rows.append({"id": law["id"], "v": json.dumps(embed(document_text(law)))})
        print(f"{number}/{len(LAWS)} {law['id']}")
        time.sleep(1)  # stay within free-tier rate limits
    with engine.begin() as db:
        db.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        db.execute(text(f"CREATE TABLE IF NOT EXISTS law_chunks (id text PRIMARY KEY, embedding vector({EMBED_DIM}))"))
        db.execute(text("ALTER TABLE law_chunks ENABLE ROW LEVEL SECURITY"))
        db.execute(text("DELETE FROM law_chunks"))
        db.execute(text("INSERT INTO law_chunks (id, embedding) VALUES (:id, CAST(:v AS vector))"), rows)
    print("Done.")


if __name__ == "__main__":
    main()
