"""Gemini calls. Only the standard library, so no new packages are needed."""
import json
import os
import urllib.error
import urllib.request

from dotenv import load_dotenv

load_dotenv()

BASE = "https://generativelanguage.googleapis.com/v1beta/models/"
EMBED_DIM = 768


class LLMError(RuntimeError):
    pass


def _call(model: str, method: str, body: dict, timeout: float) -> dict:
    key = os.getenv("GEMINI_API_KEY", "")
    if not key:
        raise LLMError("GEMINI_API_KEY is not set in backend/.env")
    request = urllib.request.Request(
        f"{BASE}{model}:{method}",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": key},
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        raise LLMError(f"Gemini returned HTTP {error.code}") from error
    except (OSError, ValueError) as error:
        raise LLMError("Could not reach Gemini") from error


def generate(prompt: str) -> str:
    """Return the model's text answer. Raises LLMError if it cannot."""
    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    data = _call(model, "generateContent", {"contents": [{"parts": [{"text": prompt}]}]}, 14)
    try:
        parts = data["candidates"][0]["content"]["parts"]
        text = "".join(p.get("text", "") for p in parts if not p.get("thought")).strip()
    except (KeyError, IndexError) as error:
        raise LLMError("Gemini returned no answer") from error
    if not text:
        raise LLMError("Gemini returned an empty answer")
    return text


def embed(text: str) -> list[float]:
    body = {"content": {"parts": [{"text": text}]}, "output_dimensionality": EMBED_DIM}
    data = _call("gemini-embedding-2", "embedContent", body, 5)
    try:
        return data["embedding"]["values"]
    except KeyError as error:
        raise LLMError("Gemini returned no embedding") from error
