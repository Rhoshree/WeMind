# pipeline/test_simple.py - Simplified version for testing without heavy model downloads
import re
import json
import os
import json
import sys
from typing import List

# Add parent directory to path to import tools
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from tools.threat_assessor import assess_threat

EMOJI_MAP = {":)": "smile", ":(": "sad"}
URL_RE = re.compile(r"https?://\S+")
MENTION_RE = re.compile(r"@[\w_]+")
HASHTAG_RE = re.compile(r"#[\w_]+")

def clean_text(t: str) -> str:
    t = t or ""
    t = URL_RE.sub(" ", t)
    t = MENTION_RE.sub(" ", t)
    t = HASHTAG_RE.sub(lambda m: m.group(0)[1:], t) # keep the word sans '#'
    # lightweight emoji mapping
    for k, v in EMOJI_MAP.items():
        t = t.replace(k, f" {v} ")
    # normalize whitespace
    t = re.sub(r"\s+", " ", t).strip()
    return t

def _load_custom_negative_words() -> set:
    try:
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        path = os.path.join(base_dir, 'data', 'custom_sentiment.json')
        if not os.path.exists(path):
            return set()
        with open(path, 'r', encoding='utf-8') as f:
            data = json.load(f) or {}
        return {str(w).strip().lower() for w in data.get('negative', []) if str(w).strip()}
    except Exception:
        return set()

CUSTOM_NEGATIVE = _load_custom_negative_words()

def simple_emotion_analysis(text: str) -> dict:
    """Simple rule-based emotion analysis for testing"""
    text_lower = text.lower()
    
    # Simple keyword-based emotion detection
    positive_words = ["good", "great", "excellent", "happy", "love", "amazing", "wonderful"]
    negative_words = [
        "bad", "terrible", "hate", "angry", "sad", "awful", "horrible",
        # English incitement words treated as negative sentiment as well
        "boycott", "ban", "harass", "dox", "exclude", "ostracize", "persecute", "intimidate",
        "bully", "terrorize", "smear", "defame",
        # Kannada examples
        "ಬಹಿಷ್ಕಾರ", # boycott
        "ಹಗೆ",      # hate
    ]
    # incorporate any custom negatives
    negative_words = list(set(negative_words) | CUSTOM_NEGATIVE)
    
    pos_count = sum(1 for word in positive_words if word in text_lower)
    neg_count = sum(1 for word in negative_words if word in text_lower)
    
    if pos_count > neg_count:
        sentiment = {"label": "positive", "score": 0.7}
        top_emotions = [{"label": "joy", "score": 0.6}]
    elif neg_count > pos_count:
        sentiment = {"label": "negative", "score": 0.7}
        top_emotions = [{"label": "anger", "score": 0.6}]
    else:
        sentiment = {"label": "neutral", "score": 0.5}
        top_emotions = [{"label": "neutral", "score": 0.5}]
    
    return {
        "sentiment": sentiment,
        "top_emotions": top_emotions
    }

def process_texts_simple(texts: List[str]):
    """Simplified processing without heavy model downloads"""
    
    for original in texts:
        cleaned = clean_text(original)
        
        # For testing, assume English text (skip translation)
        eng_text = cleaned
        
        # Simple emotion analysis
        emo = simple_emotion_analysis(eng_text)
        
        # Threat assessment
        threat = assess_threat(eng_text, emo["sentiment"]["label"], emo["top_emotions"])
        
        record = {
            "original_text": original,
            "cleaned_text": cleaned,
            "translated_text": eng_text,  # Same as cleaned for testing
            "sentiment": emo["sentiment"],
            "top_emotions": emo["top_emotions"],
            "threat": threat,
        }
        print(json.dumps(record, ensure_ascii=False, indent=2))
        print("-" * 50)

if __name__ == "__main__":
    # Demo inputs
    demo = [
        "ಈ ರಾಜಕಾರಣಿಯನ್ನು ಹೊಡೆದು ಬಿಡಬೇಕು", # Kannada: "This politician should be beaten up"
        "ಈ ನಾಯಕನು ತುಂಬಾ ಒಳ್ಳೆಯವರು", # "This leader is very good"
        "We should boycott this VIP!!",
        "This is a great day!",
        "I hate this situation",
    ]

    print("Testing simplified version (no model downloads required)...")
    print("=" * 60)
    process_texts_simple(demo)
