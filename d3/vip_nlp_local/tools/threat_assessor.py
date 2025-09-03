# tools/threat_assessor.py
from typing import Dict
import re
import json
import os


# Enhanced keyword lexicons for better threat detection
VIOLENT = {
"kill", "murder", "attack", "beat", "behead", "shoot", "hang", "assault",
"bomb", "explode", "lynch", "stab", "rape", "destroy", "eliminate", "execute",
"slaughter", "massacre", "torture", "maim", "harm", "hurt", "injure", "wound",
"violence", "violent", "aggressive", "brutal", "savage", "cruel"
}
INCITEMENT = {
"boycott", "ban", "harass", "dox", "leak", "threat", "fake", "hate", "discriminate",
"exclude", "ostracize", "persecute", "intimidate", "bully", "terrorize", "scare",
"menace", "provoke", "incite", "instigate", "stir", "agitate", "inflame",
"defame", "smear",
    # Kannada incitement/hostility examples
    "ಬಹಿಷ್ಕಾರ",  # bahishkara (boycott)
    "ಹೊಡೆ",      # hode (hit)
    "ಬಿಡಾಯಿಸು",  # dismiss/remove
    "ಹಗೆ",       # hate
}

# Optionally extend with custom keywords from data/custom_keywords.json
def _load_custom_keywords() -> Dict[str, set]:
    try:
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        path = os.path.join(base_dir, 'data', 'custom_keywords.json')
        if not os.path.exists(path):
            return {"violent": set(), "incitement": set()}
        with open(path, 'r', encoding='utf-8') as f:
            data = json.load(f) or {}
        violent = {str(w).strip().lower() for w in data.get('violent', []) if str(w).strip()}
        incite = {str(w).strip().lower() for w in data.get('incitement', []) if str(w).strip()}
        return {"violent": violent, "incitement": incite}
    except Exception:
        return {"violent": set(), "incitement": set()}

_custom = _load_custom_keywords()
if _custom["violent"]:
    VIOLENT |= _custom["violent"]
if _custom["incitement"]:
    INCITEMENT |= _custom["incitement"]


# Build regexes with word boundaries where appropriate to reduce false matches
def _build_regex(words: set) -> re.Pattern:
    escaped = [re.escape(w) for w in sorted(words) if w]
    # Use word boundaries for single tokens; allow spaces for phrases
    parts = []
    for w in escaped:
        if "\\ " in w:  # phrase with spaces
            parts.append(w)
        else:
            parts.append(rf"\\b{w}\\b")
    return re.compile(r"|".join(parts), re.IGNORECASE) if parts else re.compile(r"^$")

RE_VIOLENT = _build_regex(VIOLENT)
RE_INCITE = _build_regex(INCITEMENT)


# Output levels
GREEN, YELLOW, RED = "GREEN", "YELLOW", "RED"


def assess_threat(english_text: str, coarse_sentiment: str, top_emotions: list) -> Dict:
    text = english_text or ""
    violent_hit = bool(RE_VIOLENT.search(text))
    incite_hit = bool(RE_INCITE.search(text))

    # Emotion boosts
    emo_labels = {e["label"] if isinstance(e, dict) else e.get("label") for e in top_emotions}
    anger_like = {"anger", "annoyance", "disapproval", "disgust"}
    fear_like = {"fear", "nervousness"}
    anger_boost = len(emo_labels & anger_like) > 0
    fear_boost = len(emo_labels & fear_like) > 0

    # Rules (treat incitement as threat regardless of detected sentiment)
    if violent_hit:
        level = RED
        reason = "Violent keyword(s) detected"
    elif incite_hit:
        level = RED
        reason = "Incitement keyword(s) detected"
    elif coarse_sentiment == "negative" or anger_boost or fear_boost:
        level = YELLOW
        reason = "Negative or hostile emotion"
    else:
        level = GREEN
        reason = "No explicit threat cues"

    return {"level": level, "reason": reason, "signals": {
        "violent_keyword": violent_hit,
        "incitement_keyword": incite_hit,
        "anger_boost": anger_boost,
        "fear_boost": fear_boost,
    }}