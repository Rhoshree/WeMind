#!/usr/bin/env python3
"""
VIP NLP Model - Easy Run Script
This script provides an easy way to run the VIP NLP model with different options.
"""

import sys
import os
import argparse
from typing import List

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def run_simple_test():
    """Run the simplified version (no model downloads)"""
    print("🚀 Running Simplified Version (No Downloads Required)")
    print("=" * 60)
    from pipeline.test_simple import process_texts_simple
    
    demo = [
        "ಈ ರಾಜಕಾರಣಿಯನ್ನು ಹೊಡೆದು ಬಿಡಬೇಕು", # Kannada: "This politician should be beaten up"
        "ಈ ನಾಯಕನು ತುಂಬಾ ಒಳ್ಳೆಯವರು", # "This leader is very good"
        "We should boycott this VIP!!",
        "This is a great day!",
        "I hate this situation",
        "I want to kill this person",  # Test violent keyword
        "Let's harass them online",    # Test incitement keyword
    ]
    
    process_texts_simple(demo)

def run_full_model():
    """Run the full AI model"""
    print("🤖 Running Full AI Model (Downloads Required)")
    print("=" * 60)
    from pipeline.run_local import process_texts
    
    # Check if custom data file exists
    samples_path = os.path.join("data", "samples.txt")
    if os.path.exists(samples_path):
        print(f"📁 Loading custom data from {samples_path}")
        with open(samples_path, "r", encoding="utf-8") as f:
            demo = [line.strip() for line in f if line.strip()]
    else:
        print("📝 Using default demo data")
        demo = [
            "ಈ ರಾಜಕಾರಣಿಯನ್ನು ಹೊಡೆದು ಬಿಡಬೇಕು", # Kannada: "This politician should be beaten up"
            "ಈ ನಾಯಕನು ತುಂಬಾ ಒಳ್ಳೆಯವರು", # "This leader is very good"
            "We should boycott this VIP!!",
            "This is a great day!",
            "I hate this situation",
        ]
    
    process_texts(demo)

def test_components():
    """Test individual components"""
    print("🔧 Testing Individual Components")
    print("=" * 60)
    
    # Test threat assessment
    print("1. Testing Threat Assessment:")
    from tools.threat_assessor import assess_threat
    result = assess_threat("I hate this person", "negative", [{"label": "anger", "score": 0.8}])
    print(f"   Result: {result}")
    
    # Test text cleaning
    print("\n2. Testing Text Cleaning:")
    from pipeline.test_simple import clean_text
    result = clean_text("Check this out: https://example.com @user #hashtag :)")
    print(f"   Result: {result}")
    
    print("\n✅ Component tests completed!")

def create_sample_data():
    """Create a sample data file"""
    print("📝 Creating sample data file...")
    os.makedirs("data", exist_ok=True)
    
    sample_texts = [
        "This is a great day!",
        "I hate this situation",
        "We should boycott this person",
        "I want to kill this person",
        "Let's harass them online",
        "ನಾನು ಈ ವ್ಯಕ್ತಿಯನ್ನು ಇಷ್ಟಪಡುವುದಿಲ್ಲ",  # Kannada: "I don't like this person"
        "ಈ ನಾಯಕನು ತುಂಬಾ ಒಳ್ಳೆಯವರು",  # Kannada: "This leader is very good"
    ]
    
    with open("data/samples.txt", "w", encoding="utf-8") as f:
        for text in sample_texts:
            f.write(text + "\n")
    
    print("✅ Created data/samples.txt with sample texts")

def main():
    parser = argparse.ArgumentParser(description="VIP NLP Model Runner")
    parser.add_argument("--mode", choices=["simple", "full", "test", "create-data"], 
                       default="simple", help="Run mode")
    
    args = parser.parse_args()
    
    print("🎯 VIP NLP Model Runner")
    print("=" * 40)
    
    if args.mode == "simple":
        run_simple_test()
    elif args.mode == "full":
        run_full_model()
    elif args.mode == "test":
        test_components()
    elif args.mode == "create-data":
        create_sample_data()
    
    print("\n🎉 Done!")

if __name__ == "__main__":
    main()
