#!/usr/bin/env python3
"""
Demo script for AI Image Detection Tool
Creates sample images and tests the detection functionality
"""

import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont
import os
import random

def create_sample_real_image():
    """Create a sample 'real' looking image"""
    # Create a natural-looking image with some noise and variation
    width, height = 400, 300
    
    # Create base image with gradient
    img = np.zeros((height, width, 3), dtype=np.uint8)
    
    # Add gradient background
    for y in range(height):
        for x in range(width):
            img[y, x] = [
                int(100 + 50 * x / width),  # Red gradient
                int(150 + 30 * y / height), # Green gradient
                int(200 + 40 * (x + y) / (width + height))  # Blue gradient
            ]
    
    # Add some random noise to make it look more natural
    noise = np.random.randint(-20, 20, (height, width, 3))
    img = np.clip(img.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    
    # Add some geometric shapes
    cv2.rectangle(img, (50, 50), (150, 100), (255, 255, 255), -1)
    cv2.circle(img, (300, 150), 50, (0, 255, 0), -1)
    
    # Add text
    font = cv2.FONT_HERSHEY_SIMPLEX
    cv2.putText(img, 'Sample Real Image', (100, 250), font, 0.7, (0, 0, 0), 2)
    
    return img

def create_sample_ai_image():
    """Create a sample 'AI-generated' looking image"""
    # Create a more uniform, 'perfect' looking image
    width, height = 400, 300
    
    # Create very clean, uniform image
    img = np.zeros((height, width, 3), dtype=np.uint8)
    
    # Add very smooth gradient
    for y in range(height):
        for x in range(width):
            img[y, x] = [
                int(120 + 30 * np.sin(x * 0.02)),  # Very smooth red
                int(180 + 20 * np.cos(y * 0.03)),  # Very smooth green
                int(220 + 25 * np.sin((x + y) * 0.01))  # Very smooth blue
            ]
    
    # Add very minimal noise
    noise = np.random.randint(-5, 5, (height, width, 3))
    img = np.clip(img.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    
    # Add perfect geometric shapes
    cv2.rectangle(img, (60, 60), (140, 90), (255, 255, 255), -1)
    cv2.circle(img, (300, 150), 45, (0, 255, 0), -1)
    
    # Add text
    font = cv2.FONT_HERSHEY_SIMPLEX
    cv2.putText(img, 'Sample AI Image', (110, 250), font, 0.7, (0, 0, 0), 2)
    
    return img

def create_test_images():
    """Create test images for demonstration"""
    print("🎨 Creating sample images for testing...")
    
    # Create output directory
    os.makedirs('test_images', exist_ok=True)
    
    # Create sample real image
    real_img = create_sample_real_image()
    cv2.imwrite('test_images/sample_real.jpg', real_img)
    print("✅ Created: test_images/sample_real.jpg")
    
    # Create sample AI image
    ai_img = create_sample_ai_image()
    cv2.imwrite('test_images/sample_ai.jpg', ai_img)
    print("✅ Created: test_images/sample_ai.jpg")
    
    # Create a more complex real image
    complex_real = np.random.randint(0, 256, (300, 400, 3), dtype=np.uint8)
    # Add some structure
    cv2.rectangle(complex_real, (0, 0), (400, 100), (255, 0, 0), -1)
    cv2.rectangle(complex_real, (0, 100), (400, 200), (0, 255, 0), -1)
    cv2.rectangle(complex_real, (0, 200), (400, 300), (0, 0, 255), -1)
    # Add noise
    noise = np.random.randint(-50, 50, (300, 400, 3))
    complex_real = np.clip(complex_real.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    cv2.imwrite('test_images/complex_real.jpg', complex_real)
    print("✅ Created: test_images/complex_real.jpg")
    
    # Create a very clean AI-like image
    clean_ai = np.ones((300, 400, 3), dtype=np.uint8) * 128
    # Add perfect patterns
    for i in range(0, 400, 40):
        cv2.line(clean_ai, (i, 0), (i, 300), (255, 255, 255), 2)
    for i in range(0, 300, 30):
        cv2.line(clean_ai, (0, i), (400, i), (255, 255, 255), 2)
    cv2.imwrite('test_images/clean_ai.jpg', clean_ai)
    print("✅ Created: test_images/clean_ai.jpg")
    
    print(f"\n📁 Test images created in 'test_images/' directory")
    print("   You can now use these images to test the AI detection tool!")

def test_detection():
    """Test the detection functionality"""
    print("\n🧪 Testing AI Image Detection...")
    
    try:
        from ai_image_detector import AIImageDetector
        import tkinter as tk
        
        # Create a hidden root window for testing
        root = tk.Tk()
        root.withdraw()  # Hide the window
        
        # Create detector instance
        detector = AIImageDetector(root)
        
        # Test with sample images
        test_files = [
            'test_images/sample_real.jpg',
            'test_images/sample_ai.jpg',
            'test_images/complex_real.jpg',
            'test_images/clean_ai.jpg'
        ]
        
        for test_file in test_files:
            if os.path.exists(test_file):
                print(f"\n🔍 Testing: {test_file}")
                
                # Set the image path
                detector.image_path = test_file
                detector.current_image = cv2.imread(test_file)
                
                # Run analysis
                try:
                    # Test individual methods
                    metadata_results = detector.analyze_metadata()
                    print(f"   Metadata confidence: {metadata_results.get('confidence', 0):.3f}")
                    
                    forensics_results = detector.analyze_forensics()
                    print(f"   Forensics confidence: {forensics_results.get('confidence', 0):.3f}")
                    
                    stats_results = detector.analyze_statistics()
                    print(f"   Statistics confidence: {stats_results.get('confidence', 0):.3f}")
                    
                    ml_results = detector.ml_detection()
                    print(f"   ML prediction: {ml_results.get('prediction', 'Unknown')}")
                    print(f"   ML confidence: {ml_results.get('confidence', 0):.3f}")
                    
                except Exception as e:
                    print(f"   Error during analysis: {e}")
            else:
                print(f"   ⚠️  File not found: {test_file}")
        
        root.destroy()
        print("\n✅ Testing completed!")
        
    except ImportError as e:
        print(f"❌ Cannot test detection: {e}")
        print("   Make sure all dependencies are installed")

def main():
    """Main demo function"""
    print("🤖 AI Image Detection Tool - Demo")
    print("=" * 40)
    
    # Create test images
    create_test_images()
    
    # Test detection
    test_detection()
    
    print("\n🎯 Demo completed!")
    print("   You can now:")
    print("   1. Run 'python ai_image_detector.py' to open the GUI")
    print("   2. Upload the test images to see detection results")
    print("   3. Try with your own images")

if __name__ == "__main__":
    main()
