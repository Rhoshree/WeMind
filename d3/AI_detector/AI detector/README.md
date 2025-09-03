# AI Image Detection Tool

A comprehensive desktop application that detects whether an image is AI-generated or real using multiple detection methods including metadata analysis, image forensics, statistical analysis, machine learning, and external API services.

## Features

### 🔍 Multiple Detection Methods
- **Metadata Analysis**: Examines EXIF data for AI generation indicators
- **Image Forensics**: Analyzes noise patterns, compression artifacts, and frequency domain
- **Statistical Analysis**: Studies color distribution, edge density, and texture patterns
- **Machine Learning**: Uses feature extraction and classification algorithms
- **API Integration**: Connects to external AI detection services (Eden AI, Hive AI, Sightengine)

### 🎨 User-Friendly Interface
- Clean, modern GUI built with Tkinter
- Drag-and-drop image upload
- Real-time analysis progress
- Detailed results display
- Overall confidence scoring

### 📊 Comprehensive Analysis
- Individual method confidence scores
- Consensus-based final assessment
- Detailed technical breakdown
- Error handling and validation

## Installation

### Prerequisites
- Python 3.8 or higher
- Windows, macOS, or Linux

### Setup Instructions

1. **Clone or download the project files**
   ```bash
   # If you have git installed
   git clone <repository-url>
   cd ai-image-detector
   ```

2. **Install required packages**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**
   ```bash
   python ai_image_detector.py
   ```

### Alternative Installation (Virtual Environment)

1. **Create a virtual environment**
   ```bash
   python -m venv ai_detector_env
   
   # On Windows
   ai_detector_env\Scripts\activate
   
   # On macOS/Linux
   source ai_detector_env/bin/activate
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**
   ```bash
   python ai_image_detector.py
   ```

## Usage

### Basic Usage

1. **Launch the application**
   - Run `python ai_image_detector.py`
   - The GUI will open with upload and analysis panels

2. **Upload an image**
   - Click "Upload Image" button
   - Select an image file (JPG, PNG, BMP, TIFF, GIF)
   - The image will be displayed in the left panel

3. **Analyze the image**
   - Click "Analyze Image" button
   - Wait for the analysis to complete
   - View detailed results in the right panel

### Understanding Results

The application provides analysis from multiple methods:

- **Metadata Analysis**: Checks EXIF data for AI generation software indicators
- **Image Forensics**: Analyzes noise patterns and compression artifacts
- **Statistical Analysis**: Examines color distribution and texture patterns
- **Machine Learning**: Uses trained models to classify the image
- **API Detection**: Leverages external AI detection services
- **Overall Assessment**: Combines all methods for final confidence score

### Result Interpretation

- **High Probability (>70%)**: Strong indicators of AI generation
- **Moderate Probability (40-70%)**: Mixed signals, requires further investigation
- **Low Probability (<40%)**: Likely a real image

## API Configuration (Optional)

To use external API services, you can set up API keys:

### Environment Variables
Create a `.env` file or set environment variables:

```bash
# Eden AI API
export EDEN_AI_API_KEY="your_eden_ai_key"

# Hive AI API
export HIVE_AI_API_KEY="your_hive_ai_key"

# Sightengine API
export SIGHTENGINE_API_KEY="your_sightengine_key"
export SIGHTENGINE_API_SECRET="your_sightengine_secret"
```

### API Services

1. **Eden AI**: Multi-provider AI detection service
   - Sign up at: https://www.edenai.co/
   - Provides access to multiple AI detection providers

2. **Hive AI**: Specialized AI content detection
   - Sign up at: https://thehive.ai/
   - Focuses on AI-generated content detection

3. **Sightengine**: Content moderation and AI detection
   - Sign up at: https://sightengine.com/
   - Offers various content analysis services

## File Structure

```
ai-image-detector/
├── ai_image_detector.py      # Main application file
├── api_detector.py           # API integration module
├── requirements.txt          # Python dependencies
├── README.md                # This file
└── ai_detection_model.pkl   # ML model (created after first run)
```

## Technical Details

### Detection Methods

1. **Metadata Analysis**
   - Examines EXIF data for software indicators
   - Checks for AI generation tools in metadata
   - Analyzes creation timestamps and tools

2. **Image Forensics**
   - Noise variance analysis
   - JPEG compression artifact detection
   - Frequency domain pattern analysis
   - Regular pattern detection

3. **Statistical Analysis**
   - Color distribution entropy
   - Edge density calculation
   - Texture analysis using Local Binary Patterns
   - Statistical feature extraction

4. **Machine Learning**
   - Feature extraction from multiple image properties
   - Random Forest classification
   - Confidence scoring
   - Model persistence

5. **API Integration**
   - Multiple provider support
   - Consensus-based results
   - Error handling and fallbacks
   - Mock mode for testing

### Performance Considerations

- **Image Size**: Larger images take longer to process
- **API Calls**: External API calls may have rate limits
- **Memory Usage**: High-resolution images require more memory
- **Processing Time**: Analysis typically takes 5-15 seconds

## Troubleshooting

### Common Issues

1. **Import Errors**
   ```bash
   # Make sure all dependencies are installed
   pip install -r requirements.txt
   ```

2. **Image Loading Issues**
   - Ensure the image file is not corrupted
   - Check file format compatibility
   - Verify file permissions

3. **API Connection Issues**
   - Check internet connection
   - Verify API keys are correct
   - Check API service status

4. **Memory Issues**
   - Try with smaller images
   - Close other applications
   - Restart the application

### Error Messages

- **"Please upload an image first"**: Click the Upload Image button
- **"Failed to load image"**: Check image file format and integrity
- **"API detection failed"**: Check API keys and internet connection
- **"Analysis failed"**: Check image format and try again

## Contributing

### Development Setup

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Code Style

- Follow PEP 8 guidelines
- Use meaningful variable names
- Add docstrings to functions
- Include error handling

## License

This project is open source and available under the MIT License.

## Disclaimer

This tool is for educational and research purposes. While it uses multiple detection methods, no system is 100% accurate. Always use multiple verification methods for critical decisions.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the error messages
3. Check API service status
4. Create an issue with detailed information

## Future Enhancements

- [ ] Batch image processing
- [ ] Command-line interface
- [ ] Web-based version
- [ ] Additional API providers
- [ ] Advanced ML models
- [ ] Real-time video analysis
- [ ] Plugin system for custom detectors
