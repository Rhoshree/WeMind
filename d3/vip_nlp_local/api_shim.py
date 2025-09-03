#!/usr/bin/env python3
"""
Lightweight API shim to run the simplified VIP NLP pipeline and return JSON.
Reads a JSON array of texts from stdin and prints a JSON array of results.
"""

import sys
import json
import os
from typing import List

# Ensure package imports work when executed directly
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(CURRENT_DIR)
if CURRENT_DIR not in sys.path:
    sys.path.append(CURRENT_DIR)
if PARENT_DIR not in sys.path:
    sys.path.append(PARENT_DIR)

try:
    from pipeline.test_simple import clean_text, simple_emotion_analysis
    from tools.threat_assessor import assess_threat
except Exception as e:
    print(json.dumps({"error": f"Import error: {e}"}))
    sys.exit(1)


def analyze_texts(texts: List[str]):
    results = []
    for original in texts:
        original = original or ""
        cleaned = clean_text(original)
        eng_text = cleaned
        emo = simple_emotion_analysis(eng_text)
        threat = assess_threat(eng_text, emo["sentiment"]["label"], emo["top_emotions"]) 
        results.append({
            "original_text": original,
            "cleaned_text": cleaned,
            "translated_text": eng_text,
            "sentiment": emo["sentiment"],
            "top_emotions": emo["top_emotions"],
            "threat": threat,
        })
    return results


def main():
    try:
        raw = sys.stdin.read()
        payload = json.loads(raw) if raw.strip() else {}
        texts = payload.get("texts", [])
        if not isinstance(texts, list):
            raise ValueError("'texts' must be a list of strings")
        results = analyze_texts(texts)
        print(json.dumps({"results": results}, ensure_ascii=False))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)


if __name__ == "__main__":
    main()


