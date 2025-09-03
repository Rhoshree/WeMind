# tools/goemotions_tool.py
from typing import List, Dict, Any
from transformers import pipeline


# Emotion → coarse sentiment mapping (simple, effective)
POSITIVE = {"admiration", "amusement", "approval", "caring", "desire", "excitement", "gratitude", "joy", "love", "optimism", "pride", "relief"}
NEGATIVE = {"anger", "annoyance", "disappointment", "disapproval", "disgust", "embarrassment", "fear", "grief", "nervousness", "remorse", "sadness"}
MIXED = {"confusion", "realization", "surprise", "neutral", "curiosity"}


class GoEmotionsAnalyzer:
    def __init__(self, model_name: str = "cardiffnlp/twitter-roberta-base-emotion"):
        # return_all_scores=True gives per-label probabilities
        self.clf = pipeline("text-classification", model=model_name, return_all_scores=True, top_k=None)

    def analyze(self, text: str, top_k: int = 3) -> Dict[str, Any]:
        if not text.strip():
            return {"top_emotions": [], "sentiment": {"label": "neutral", "score": 0.0}}
        scores = self.clf(text)[0] # list of {label, score}
        # sort by confidence
        ranked = sorted(scores, key=lambda x: x["score"], reverse=True)
        top = ranked[:top_k]
        # coarse sentiment from weighted emotions
        pos = sum(e["score"] for e in ranked if e["label"] in POSITIVE)
        neg = sum(e["score"] for e in ranked if e["label"] in NEGATIVE)
        neu = sum(e["score"] for e in ranked if e["label"] in MIXED)
        if max(pos, neg, neu) == neg:
            label = "negative"
            score = neg - max(pos, neu)
        elif max(pos, neg, neu) == pos:
            label = "positive"
            score = pos - max(neg, neu)
        else:
            label = "neutral"
            score = neu - max(pos, neg)
        return {
            "top_emotions": top,
            "sentiment": {"label": label, "score": round(float(score), 4)}
        }