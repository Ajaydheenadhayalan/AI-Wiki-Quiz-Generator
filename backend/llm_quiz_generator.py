import os
import json
from typing import Any, List, Tuple
from dotenv import load_dotenv
import google.generativeai as genai
from models import QuizOutput

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
if not API_KEY:
    raise RuntimeError("Set GEMINI_API_KEY or GOOGLE_API_KEY in backend/.env")

genai.configure(api_key=API_KEY)

PROMPT_TEMPLATE = """You are an educational content generator.
STRICTLY based on the provided Wikipedia article text:
1) Write a concise summary.
2) Extract key entities (people, organizations, locations).
3) List the main sections.
4) Generate 5–10 MCQs with EXACTLY 4 options each (A–D), one correct answer, a brief explanation, and a difficulty label (easy|medium|hard).
5) Suggest a few related topics.

CRITICAL RULES:
- Use ONLY facts present in the text.
- Return VALID JSON that matches THIS schema exactly (no extra keys, no markdown, no comments):

{{
  "url": "string",
  "title": "string",
  "summary": "string",
  "key_entities": {{
    "people": ["string"],
    "organizations": ["string"],
    "locations": ["string"]
  }},
  "sections": ["string"],
  "quiz": [
    {{
      "question": "string",
      "options": ["string","string","string","string"],
      "answer": "string",
      "difficulty": "easy" | "medium" | "hard",
      "explanation": "string"
    }}
  ],
  "related_topics": ["string"]
}}

Return ONLY the JSON, nothing else.

INPUT:
URL: {url}
TITLE: {title}
ARTICLE_TEXT:
{article_text}
"""

def _pick_model() -> str:
    """
    Detect available models on this API key and pick a good one that supports generateContent.
    Preference: gemini-1.5-flash > gemini-1.5-flash-8b > any 'flash' > any generateContent-capable model.
    Allows override with GEMINI_MODEL env if it exists and is supported.
    """
    models = list(genai.list_models())
    gen_models = [m for m in models if "generateContent" in getattr(m, "supported_generation_methods", [])]
    if not gen_models:
        raise RuntimeError("No Gemini models with generateContent are available to this API key.")

    names = [m.name for m in gen_models] 
    simple = [n.split("/")[-1] for n in names]

    desired = os.getenv("GEMINI_MODEL")
    if desired:
        if desired in simple:
            return f"models/{desired}"
        if desired.startswith("models/") and desired.split("/")[-1] in simple:
            return desired
        
    preferences: List[str] = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-8b",
    ]

    for p in preferences:
        if p in simple:
            return f"models/{p}"

    for s in simple:
        if "flash" in s:
            return f"models/{s}"
    return names[0]

def _clean_json_text(text: str) -> str:
    text = (text or "").strip()
    if not text:
        return text
    if text.startswith("```"):
        text = text.strip().strip("`")
        if text.startswith("json"):
            text = text[4:].lstrip()
    if text and not (text.strip().startswith("{") and text.strip().endswith("}")):
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            text = text[start : end + 1]
    return text

def _try_once(model_name: str, prompt: str) -> Tuple[bool, dict | str]:
    try:
        model = genai.GenerativeModel(model_name)
        resp = model.generate_content(prompt)
        text = _clean_json_text(getattr(resp, "text", "") or "")
        if not text:
            return False, "Empty model response"

        data = json.loads(text)
        QuizOutput.model_validate(data)
        for q in data.get("quiz", []):
            if isinstance(q.get("difficulty"), str):
                q["difficulty"] = q["difficulty"].lower()
        QuizOutput.model_validate(data)
        return True, data
    except Exception as e:
        return False, f"{type(e).__name__}: {e}"

def generate_quiz(url: str, title: str, article_text: str) -> dict[str, Any]:
    article_text = (article_text or "")[:18000]
    prompt = PROMPT_TEMPLATE.format(url=url, title=title, article_text=article_text)

    model_name = _pick_model()
    ok, result = _try_once(model_name, prompt)
    if ok:
        result["url"] = url
        result["title"] = result.get("title") or title
        return result

    nudge_prompt = prompt + "\n\nREMINDER: Return ONLY pure JSON that exactly matches the schema. No markdown."
    ok2, result2 = _try_once(model_name, nudge_prompt)
    if ok2:
        result2["url"] = url
        result2["title"] = result2.get("title") or title
        return result2

    raise RuntimeError(f"Model {model_name} failed. Last error: {result2 if not ok2 else result}")
