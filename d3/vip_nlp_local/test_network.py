# test_network.py - Test network connectivity and model availability
import requests
import sys

def test_huggingface_connectivity():
    """Test if we can reach Hugging Face"""
    print("Testing Hugging Face connectivity...")
    try:
        response = requests.get("https://huggingface.co", timeout=10)
        if response.status_code == 200:
            print("✓ Hugging Face is accessible")
            return True
        else:
            print(f"✗ Hugging Face returned status code: {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Cannot reach Hugging Face: {e}")
        return False

def test_simple_model_download():
    """Test downloading a small model"""
    print("\nTesting simple model download...")
    try:
        from transformers import pipeline
        print("Trying to download a small sentiment analysis model...")
        # Use a very small, reliable model
        model = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")
        print("✓ Successfully downloaded sentiment model!")
        
        # Test it
        result = model("I love this!")
        print(f"Test result: {result}")
        return True
    except Exception as e:
        print(f"✗ Model download failed: {e}")
        return False

if __name__ == "__main__":
    print("Network and Model Test")
    print("=" * 30)
    
    # Test 1: Network connectivity
    network_ok = test_huggingface_connectivity()
    
    # Test 2: Simple model download
    if network_ok:
        model_ok = test_simple_model_download()
        
        if model_ok:
            print("\n🎉 SUCCESS: You can download models!")
            print("Next step: Try running the full model")
        else:
            print("\n⚠️  Model download failed, but network is OK")
            print("This might be a temporary issue. Try again later.")
    else:
        print("\n❌ Network connectivity issues detected")
        print("Recommendation: Use the simplified version for now")
        print("Run: python pipeline/test_simple.py")
