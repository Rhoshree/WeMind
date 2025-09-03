#!/usr/bin/env python3
"""
Debug script to test the API shim functionality
"""

import sys
import json
import os

# Ensure package imports work when executed directly
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(CURRENT_DIR)
if CURRENT_DIR not in sys.path:
    sys.path.append(CURRENT_DIR)
if PARENT_DIR not in sys.path:
    sys.path.append(PARENT_DIR)

print("Testing imports...", file=sys.stderr)

try:
    from pipeline.test_simple import clean_text, simple_emotion_analysis
    from tools.threat_assessor import assess_threat
    print("All imports successful!", file=sys.stderr)
except Exception as e:
    print(f"Import error: {e}", file=sys.stderr)
    sys.exit(1)

print("Testing text analysis...", file=sys.stderr)

try:
    test_text = "This is a test tweet"
    cleaned = clean_text(test_text)
    print(f"Cleaned text: {cleaned}", file=sys.stderr)
    
    emo = simple_emotion_analysis(cleaned)
    print(f"Emotion analysis: {emo}", file=sys.stderr)
    
    threat = assess_threat(cleaned, emo["sentiment"]["label"], emo["top_emotions"])
    print(f"Threat assessment: {threat}", file=sys.stderr)
    
    result = {
        "original_text": test_text,
        "cleaned_text": cleaned,
        "translated_text": cleaned,
        "sentiment": emo["sentiment"],
        "top_emotions": emo["top_emotions"],
        "threat": threat,
    }
    
    print(json.dumps({"results": [result]}, ensure_ascii=False))
    print("Test completed successfully!", file=sys.stderr)
    
except Exception as e:
    print(f"Analysis error: {e}", file=sys.stderr)
    print(json.dumps({"error": str(e)}))
    sys.exit(1)
