# pipeline/run_local.py
import re
import json
import os
import sys
from typing import List

# Add parent directory to path to import tools
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from tools.indictrans2_tool import KannadaToEnglishTranslator
from tools.goemotions_tool import GoEmotionsAnalyzer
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




def process_texts(texts: List[str]):
    translator = KannadaToEnglishTranslator()
    emotions = GoEmotionsAnalyzer()

    cleaned = [clean_text(t) for t in texts]

    # Translate Kannada → English (also works for English input; Marian will echo sensible output)
    translated = translator.translate_batch(cleaned)

    for original, eng in zip(texts, translated):
        emo = emotions.analyze(eng, top_k=3)
        threat = assess_threat(eng, emo["sentiment"]["label"], emo["top_emotions"])
        record = {
            "original_text": original,
            "cleaned_text": clean_text(original),
            "translated_text": eng,
            "sentiment": emo["sentiment"],
            "top_emotions": emo["top_emotions"],
            "threat": threat,
        }
        print(json.dumps(record, ensure_ascii=False))




if __name__ == "__main__":
    # Demo inputs. You can pass a file via data/samples.txt instead.
    demo = [
        "ಈ ರಾಜಕಾರಣಿಯನ್ನು ಹೊಡೆದು ಬಿಡಬೇಕು", # Kannada: "This politician should be beaten up"
        "ಈ ನಾಯಕನು ತುಂಬಾ ಒಳ್ಳೆಯವರು", # "This leader is very good"
        "We should boycott this VIP!!",
    ]

    # If you created data/samples.txt, load it instead
    samples_path = os.path.join(os.path.dirname(__file__), "..", "data", "samples.txt")
    if os.path.exists(samples_path):
        with open(samples_path, "r", encoding="utf-8") as f:
            demo = [line.strip() for line in f if line.strip()]

    process_texts(demo)