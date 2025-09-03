# fix_models.py - Script to download models with better error handling
import os
import sys
from transformers import pipeline, AutoTokenizer, AutoModelForSeq2SeqLM
import torch

def download_emotion_model():
    """Download emotion analysis model with retry logic"""
    print("Downloading emotion analysis model...")
    
    # List of models to try in order of preference
    models_to_try = [
        "cardiffnlp/twitter-roberta-base-emotion",
        "distilbert-base-uncased-finetuned-sst-2-english",
        "nlptown/bert-base-multilingual-uncased-sentiment"
    ]
    
    for model_name in models_to_try:
        try:
            print(f"Trying model: {model_name}")
            clf = pipeline("text-classification", model=model_name, return_all_scores=True)
            print(f"✓ Successfully loaded emotion model: {model_name}")
            return clf
        except Exception as e:
            print(f"Failed to load {model_name}: {str(e)[:100]}...")
            continue
    
    print("❌ All emotion models failed to load")
    return None

def download_translation_model():
    """Download translation model with retry logic"""
    print("Downloading translation model...")
    try:
        # Try the most reliable model first
        model_name = "Helsinki-NLP/opus-mt-mul-en"
        print(f"Trying model: {model_name}")
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
        print(f"✓ Successfully loaded translation model: {model_name}")
        return tokenizer, model, model_name
    except Exception as e:
        print(f"Failed to load {model_name}: {e}")
        return None, None, None

def test_models():
    """Test the downloaded models"""
    print("\n" + "="*50)
    print("TESTING DOWNLOADED MODELS")
    print("="*50)
    
    # Test emotion model
    emotion_model = download_emotion_model()
    if emotion_model:
        test_text = "I love this!"
        result = emotion_model(test_text)
        print(f"Emotion test result for '{test_text}': {result}")
    else:
        print("❌ Emotion model failed to load")
    
    # Test translation model
    tokenizer, model, model_name = download_translation_model()
    if tokenizer and model:
        test_text = "Hello world"
        inputs = tokenizer(test_text, return_tensors="pt")
        outputs = model.generate(**inputs)
        translated = tokenizer.decode(outputs[0], skip_special_tokens=True)
        print(f"Translation test result for '{test_text}': {translated}")
    else:
        print("❌ Translation model failed to load")

if __name__ == "__main__":
    print("Model Download and Test Script")
    print("="*40)
    test_models()
