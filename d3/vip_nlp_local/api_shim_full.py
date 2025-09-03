#!/usr/bin/env python3
"""
Full VIP NLP Model API shim - Uses the complete AI pipeline with translation and emotion analysis.
Reads a JSON array of texts from stdin and prints a JSON array of results.
"""

import sys
import json
import os
from typing import List
from contextlib import redirect_stdout
import io

# Ensure package imports work when executed directly
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(CURRENT_DIR)
if CURRENT_DIR not in sys.path:
    sys.path.append(CURRENT_DIR)
if PARENT_DIR not in sys.path:
    sys.path.append(PARENT_DIR)

try:
    from pipeline.run_local import clean_text
    from tools.indictrans2_tool import KannadaToEnglishTranslator
    from tools.goemotions_tool import GoEmotionsAnalyzer
    from tools.threat_assessor import assess_threat
except Exception as e:
    # Print as JSON to stdout so Node can see the error
    print(json.dumps({"error": f"Import error: {e}"}))
    sys.exit(1)


def analyze_texts_full(texts: List[str]):
    results = []
    # Redirect any library prints to stderr
    with redirect_stdout(sys.stderr):
        translator = KannadaToEnglishTranslator()
        emotions = GoEmotionsAnalyzer()
        cleaned = [clean_text(t) for t in texts]
        translated = translator.translate_batch(cleaned)

    for original, eng in zip(texts, translated):
        with redirect_stdout(sys.stderr):
            emo = emotions.analyze(eng, top_k=3)
        threat = assess_threat(eng, emo["sentiment"]["label"], emo["top_emotions"])
        results.append({
            "original_text": original,
            "cleaned_text": clean_text(original),
            "translated_text": eng,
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
        results = analyze_texts_full(texts)
        # Only this final JSON goes to stdout
        print(json.dumps({"results": results}, ensure_ascii=False))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)


if __name__ == "__main__":
    main()
