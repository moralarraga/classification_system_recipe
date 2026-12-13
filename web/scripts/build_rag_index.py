"""Precompute the RAG passage embeddings for the website.

Same steps as RAG.ipynb (recipe text -> 200-word passages -> all-mpnet-base-v2 ->
normalize), saved so the site does not have to embed 800+ passages in the browser.

Run from the web/ folder (needs: pip install sentence-transformers numpy):
    python scripts/build_rag_index.py
Writes public/rag/passages.json and public/rag/embeddings.bin (float32).
Re-run whenever public/recipes.json or public/test_recipes.json change.
"""
import json
import os

import numpy as np
from sentence_transformers import SentenceTransformer

MODEL = "sentence-transformers/all-mpnet-base-v2"
PASSAGE_WORDS = 200
HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(HERE, "..", "public")

data = []
for name in ["recipes.json", "test_recipes.json"]:
    with open(os.path.join(PUBLIC, name), "r", encoding="utf-8") as file:
        data += json.load(file)

recipe_ids, recipes = [], []
for recipe in data:
    time = recipe["time"]
    culture = recipe["cultural relevance"]
    parts = [
        recipe["title"] + ".",
        recipe["description"],
        "Ingredients: " + "; ".join(ing["raw"] for ing in recipe["ingredients"]),
        "Steps: " + " ".join(recipe["steps"]),
        f"Prep time: {time['prep_min']} min." if time["prep_min"] is not None else None,
        f"Cook time: {time['cook_min']} min." if time["cook_min"] is not None else None,
        f"Total time: {time['total_min']} min." if time["total_min"] is not None else None,
        f"Servings: {recipe['servings']}." if recipe["servings"] is not None else None,
        f"Cultural relevance score: {culture['score']}." if culture["score"] is not None else None,
        culture["reasoning"],
    ]
    text = " ".join(p for p in parts if p)
    recipe_ids.append(recipe["id"])
    recipes.append(" ".join(text.split()))
print(f"{len(recipes):,} recipes")

rows = []
for recipe_id, text in zip(recipe_ids, recipes):
    words = text.split()
    n_parts = max(1, -(-len(words) // PASSAGE_WORDS))   # ceiling division
    for part in range(n_parts):
        rows.append({"recipe_id": recipe_id, "part": part + 1, "n_parts": n_parts,
                     "text": " ".join(words[part * PASSAGE_WORDS:(part + 1) * PASSAGE_WORDS])})
print(f"{len(rows):,} passages")


def normalize(matrix):
    row_norms = np.linalg.norm(matrix, axis=1, keepdims=True)
    return matrix / row_norms


encoder = SentenceTransformer(MODEL)
doc_embeddings = normalize(encoder.encode([r["text"] for r in rows])).astype("<f4")

out = os.path.join(PUBLIC, "rag")
os.makedirs(out, exist_ok=True)
with open(os.path.join(out, "passages.json"), "w", encoding="utf-8") as file:
    json.dump({"model": MODEL, "dim": int(doc_embeddings.shape[1]), "passages": rows}, file, ensure_ascii=False)
doc_embeddings.tofile(os.path.join(out, "embeddings.bin"))
print("Wrote public/rag/passages.json and public/rag/embeddings.bin")
