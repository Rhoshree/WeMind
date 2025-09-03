#!/usr/bin/env python3
"""
Simple launcher script for the AI Image Detection Tool
"""

import sys
import os

def check_dependencies():
    """Check if required dependencies are installed"""
    required_packages = [
        'tkinter',
        'PIL',
        'cv2',
        'numpy',
        'sklearn',
        'matplotlib',
        'seaborn',
        'requests',
        'joblib'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            if package == 'tkinter':
                import tkinter
            elif package == 'PIL':
                from PIL import Image
            elif package == 'cv2':
                import cv2
            elif package == 'numpy':
                import numpy
            elif package == 'sklearn':
                import sklearn
            elif package == 'matplotlib':
                import matplotlib
            elif package == 'seaborn':
                import seaborn
            elif package == 'requests':
                import requests
            elif package == 'joblib':
                import joblib
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print("❌ Missing required packages:")
        for package in missing_packages:
            print(f"   - {package}")
        print("\n📦 Please install missing packages:")
        print("   pip install -r requirements.txt")
        return False
    
    print("✅ All required packages are installed")
    return True

def main():
    """Main launcher function"""
    print("🤖 AI Image Detection Tool Launcher")
    print("=" * 40)
    
    # Check dependencies
    if not check_dependencies():
        sys.exit(1)
    
    # Check if main application file exists
    if not os.path.exists('ai_image_detector.py'):
        print("❌ Main application file 'ai_image_detector.py' not found")
        print("   Please ensure you're running this from the correct directory")
        sys.exit(1)
    
    # Check if API detector file exists
    if not os.path.exists('api_detector.py'):
        print("❌ API detector file 'api_detector.py' not found")
        print("   Please ensure you're running this from the correct directory")
        sys.exit(1)
    
    print("🚀 Starting AI Image Detection Tool...")
    print("   Close this window to exit the application")
    print("=" * 40)
    
    try:
        # Import and run the main application
        from ai_image_detector import main as run_app
        run_app()
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("   Please check that all files are present and dependencies are installed")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Application error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
