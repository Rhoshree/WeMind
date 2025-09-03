# tools/indictrans2_tool.py
from typing import List
import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM


# Updated with more reliable translation models
CANDIDATE_MODELS = [
"Helsinki-NLP/opus-mt-mul-en", # Multi-language to English (most reliable)
"Helsinki-NLP/opus-mt-kn-en", # MarianMT Kannada -> English
"facebook/m2m100_418M", # Facebook's multilingual model
"t5-small", # Google's T5 model (fallback)
]


class KannadaToEnglishTranslator:
    def __init__(self, model_name: str | None = None, device: str | None = None):
        self.model_name = model_name
        self.device = device or ("cuda" if torch.cuda.is_available() else "cpu")
        self.tokenizer = None
        self.model = None
        self._load_model()

    def _load_model(self):
        errors = []
        names_to_try = [self.model_name] if self.model_name else CANDIDATE_MODELS
        for name in names_to_try:
            if name is None:
                continue
            try:
                self.tokenizer = AutoTokenizer.from_pretrained(name, trust_remote_code=True)
                self.model = AutoModelForSeq2SeqLM.from_pretrained(name, torch_dtype=torch.float16 if self.device == "cuda" else torch.float32)
                self.model.to(self.device)
                self.model_name = name
                print(f"[Translator] Loaded model: {name} on {self.device}")
                return
            except Exception as e:
                errors.append((name, str(e)))
        # If we got here, raise a helpful error
        msg = "\n".join([f"- {n}: {err[:180]}" for n, err in errors])
        raise RuntimeError(f"Failed to load any translation model. Tried:\n{msg}")

    @torch.inference_mode()
    def translate_batch(self, texts: List[str], max_new_tokens: int = 200, batch_size: int = 8) -> List[str]:
        out: List[str] = []
        self.model.eval()
        for i in range(0, len(texts), batch_size):
            chunk = texts[i:i+batch_size]
            encoded = self.tokenizer(chunk, return_tensors="pt", padding=True, truncation=True).to(self.device)
            generated = self.model.generate(**encoded, max_new_tokens=max_new_tokens)
            decoded = self.tokenizer.batch_decode(generated, skip_special_tokens=True)
            out.extend(decoded)
        return out

    def translate(self, text: str) -> str:
        return self.translate_batch([text])[0]