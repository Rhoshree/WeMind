# Quick Start Guide - AI Image Detection Tool

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the Application
```bash
python ai_image_detector.py
```

### 3. Test with Sample Images
```bash
python demo.py
```

## 📁 Project Files

| File | Description |
|------|-------------|
| `ai_image_detector.py` | Main application with GUI |
| `api_detector.py` | External API integration |
| `run_detector.py` | Launcher with dependency check |
| `demo.py` | Creates test images and runs demo |
| `requirements.txt` | Python dependencies |
| `README.md` | Full documentation |

## 🎯 How to Use

1. **Launch**: Run `python ai_image_detector.py`
2. **Upload**: Click "Upload Image" and select a file
3. **Analyze**: Click "Analyze Image" to run detection
4. **Review**: Check results in the right panel

## 🔍 Detection Methods

- **Metadata Analysis**: Checks EXIF data for AI software
- **Image Forensics**: Analyzes noise and compression patterns
- **Statistical Analysis**: Studies color and texture distributions
- **Machine Learning**: Uses trained models for classification
- **API Integration**: Leverages external AI detection services

## 📊 Understanding Results

- **High Probability (>70%)**: Strong AI generation indicators
- **Moderate Probability (40-70%)**: Mixed signals
- **Low Probability (<40%)**: Likely real image

## 🛠️ Troubleshooting

### Common Issues
- **Import errors**: Run `pip install -r requirements.txt`
- **Image won't load**: Check file format (JPG, PNG, BMP, TIFF, GIF)
- **API errors**: Check internet connection and API keys

### Quick Fixes
```bash
# Reinstall dependencies
pip install --upgrade -r requirements.txt

# Check Python version
python --version  # Should be 3.8+

# Test with demo
python demo.py
```

## 🔑 API Setup (Optional)

To use external AI detection services:

1. Get API keys from:
   - [Eden AI](https://www.edenai.co/)
   - [Hive AI](https://thehive.ai/)
   - [Sightengine](https://sightengine.com/)

2. Set environment variables:
```bash
export EDEN_AI_API_KEY="your_key_here"
export HIVE_AI_API_KEY="your_key_here"
export SIGHTENGINE_API_KEY="your_key_here"
```

## 📈 Performance Tips

- Use images under 2MB for faster processing
- Close other applications for better performance
- API calls may take 5-15 seconds
- Larger images require more memory

## 🎨 Test Images

Run `python demo.py` to create sample images:
- `test_images/sample_real.jpg` - Natural looking image
- `test_images/sample_ai.jpg` - AI-generated looking image
- `test_images/complex_real.jpg` - Complex real image
- `test_images/clean_ai.jpg` - Very clean AI-like image

## 📞 Support

1. Check this Quick Start guide
2. Read the full README.md
3. Run the demo to test functionality
4. Check error messages for specific issues

## ⚡ Quick Commands

```bash
# Install and run
pip install -r requirements.txt && python ai_image_detector.py

# Create test images
python demo.py

# Check dependencies
python run_detector.py

# Full setup with virtual environment
python -m venv ai_env && ai_env\Scripts\activate && pip install -r requirements.txt
```

---

**Ready to detect AI images? Start with `python ai_image_detector.py`!** 🚀
