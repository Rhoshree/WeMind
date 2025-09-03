# Celebrity Impersonation Detection System

A specialized system for detecting fake accounts that impersonate celebrities on social media platforms. The system uses a pre-trained BERT model to analyze text content and identify potential impersonation attempts.

## Project Structure

```
fake_acc/
├── bert-tiny-finetuned-fake-news-detection/  # Pre-trained BERT model
├── fake_news_detector.py                     # Celebrity impersonation detector
├── twitter_integration.py                    # Twitter API integration
├── main.py                                   # Main demonstration system
├── requirements.txt                          # Dependencies
├── twitter_credentials.json.example          # Twitter API credentials template
├── README.md                                 # This file
└── results/                                  # Analysis results (created automatically)
```

## Features

### 🎭 **Celebrity Impersonation Detection**
- **Text Analysis**: Analyzes account descriptions, bios, and posts
- **Pattern Recognition**: Detects common impersonation tactics
- **Risk Scoring**: Provides comprehensive risk assessment
- **Real-time Processing**: Works with live data from social media

### 🔍 **Detection Capabilities**
- **Suspicious Phrases**: Identifies common impersonator language
- **Verification Claims**: Detects false verification assertions
- **Excessive Capitalization**: Flags suspicious text formatting
- **Username Patterns**: Analyzes suspicious username variations

### 🐦 **Twitter API Integration** (Ready for Later Use)
- **Real-time Monitoring**: Search for impersonators of specific celebrities
- **Account Analysis**: Comprehensive analysis of Twitter accounts
- **Batch Processing**: Analyze multiple accounts efficiently
- **Results Export**: Save findings to JSON files

## Installation

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Verify the pre-trained model:**
   - The `bert-tiny-finetuned-fake-news-detection/` folder should contain:
     - `config.json`
     - `pytorch_model.bin`
     - `tokenizer.json`
     - `vocab.txt`

## Quick Start

### 1. Test the Impersonation Detector

```bash
python fake_news_detector.py
```

This will run a demonstration with example celebrity accounts.

### 2. Run the Main System

```bash
python main.py
```

This will:
- Initialize the impersonation detector
- Analyze sample celebrity accounts
- Show risk assessments and recommendations
- Save results to the `results/` folder

### 3. Analyze Custom Accounts

Use the main system's custom analysis option to test your own account data.

## Usage Examples

### Basic Text Analysis

```python
from fake_news_detector import CelebrityImpersonationDetector

# Initialize detector
detector = CelebrityImpersonationDetector()

# Analyze account text
analysis = detector.analyze_account_text(
    text="This is the REAL Elon Musk official account!",
    username="elon_musk_official",
    account_name="Elon Musk"
)

print(f"Risk Assessment: {analysis['overall_assessment']}")
print(f"Risk Score: {analysis['overall_risk_score']:.3f}")
```

### Batch Analysis

```python
# Analyze multiple accounts
accounts = [
    {'username': 'user1', 'name': 'Celebrity Name', 'description': 'Account description'},
    {'username': 'user2', 'name': 'Another Celebrity', 'description': 'Another description'}
]

results = detector.analyze_accounts_batch(accounts)
```

### Twitter API Integration (When Ready)

```python
from twitter_integration import TwitterImpersonationDetector

# Initialize with your credentials
detector = TwitterImpersonationDetector(
    api_key="your_key",
    api_secret="your_secret",
    access_token="your_token",
    access_token_secret="your_token_secret"
)

# Monitor celebrities for impersonators
results = detector.monitor_celebrity_impersonators(
    celebrity_names=['Elon Musk', 'Taylor Swift']
)
```

## Detection Patterns

### High-Risk Indicators
- **Verification Claims**: "Official", "Verified", "Real"
- **Excessive Capitalization**: "THIS IS THE REAL ACCOUNT!"
- **Suspicious Phrases**: "Follow me for exclusive content"
- **Impersonation Language**: "I am the real", "This is me"

### Risk Assessment Levels
- **VERY_HIGH_RISK**: > 0.8 (High probability of impersonation)
- **HIGH_RISK**: 0.6 - 0.8 (Likely impersonator)
- **MEDIUM_RISK**: 0.4 - 0.6 (Suspicious but uncertain)
- **LOW_RISK**: 0.2 - 0.4 (Probably legitimate)
- **VERY_LOW_RISK**: < 0.2 (Very likely legitimate)

## Twitter API Setup (For Future Use)

### 1. Get Twitter API Access
- Apply for Twitter Developer access at [developer.twitter.com](https://developer.twitter.com)
- Create a new app and get your API credentials

### 2. Set Up Credentials
```bash
# Copy the example file
cp twitter_credentials.json.example twitter_credentials.json

# Edit with your actual credentials
nano twitter_credentials.json
```

### 3. Test Integration
```bash
python twitter_integration.py
```

## Data Format

### Account Information
```json
{
    "username": "elon_musk_official",
    "name": "Elon Musk",
    "description": "Account description or bio text"
}
```

### Analysis Results
```json
{
    "username": "elon_musk_official",
    "name": "Elon Musk",
    "ml_prediction": "FAKE",
    "overall_risk_score": 0.85,
    "overall_assessment": "HIGH_RISK",
    "impersonation_patterns": {
        "suspicious_phrases": ["official", "real"],
        "verification_claims": true,
        "risk_score": 0.4
    },
    "recommendations": [
        "High probability of impersonation - investigate further"
    ]
}
```

## Performance Tips

1. **Text Analysis**:
   - Process texts in batches for efficiency
   - Consider text length limits (max 512 tokens)
   - Use GPU if available for faster inference

2. **Twitter API**:
   - Respect rate limits (built-in handling)
   - Use batch operations when possible
   - Save results to avoid re-analyzing

3. **Pattern Detection**:
   - Customize suspicious phrases for your use case
   - Adjust risk thresholds based on your needs
   - Monitor false positives and adjust accordingly

## Customization

### Adding New Celebrity Names
```python
# In twitter_integration.py
self.celebrity_names = [
    'Your Celebrity Name',
    'Another Celebrity',
    # ... add more
]
```

### Customizing Suspicious Patterns
```python
# In fake_news_detector.py
suspicious_phrases = [
    'your_custom_phrase',
    'another_pattern',
    # ... add more
]
```

### Adjusting Risk Thresholds
```python
# Modify the risk assessment method
def _get_risk_assessment(self, risk_score: float) -> str:
    if risk_score > 0.9:  # Customize thresholds
        return 'EXTREMELY_HIGH_RISK'
    # ... rest of the method
```

## Troubleshooting

### Common Issues

1. **Model Loading Errors**:
   - Check that all BERT model files are present
   - Verify file paths are correct
   - Ensure sufficient disk space

2. **Memory Issues**:
   - Reduce batch sizes
   - Use CPU instead of GPU if needed
   - Process data in smaller chunks

3. **Twitter API Errors**:
   - Verify your credentials are correct
   - Check API rate limits
   - Ensure you have the necessary permissions

### Getting Help

- Check the example code in each file
- Run the demonstration scripts
- Verify your data format matches examples
- Check Python version compatibility (3.7+ recommended)

## Future Enhancements

### Planned Features
- **Image Analysis**: Detect fake profile pictures
- **Behavioral Analysis**: Analyze posting patterns
- **Network Analysis**: Examine follower/following relationships
- **Real-time Alerts**: Notify when new impersonators are detected

### Integration Possibilities
- **Discord Bot**: Real-time monitoring and alerts
- **Web Dashboard**: Visual analysis and reporting
- **API Endpoints**: RESTful API for external integration
- **Database Storage**: Persistent storage of analysis results

## License

This project is provided as-is for educational and research purposes. The pre-trained BERT model is subject to its original license terms.

## Contributing

Feel free to:
- Report bugs
- Suggest improvements
- Add new detection patterns
- Enhance documentation
- Share analysis results

---

**Happy detecting! 🕵️‍♂️✨**
