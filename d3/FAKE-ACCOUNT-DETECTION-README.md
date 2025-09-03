# Fake Account Detection System

This system integrates with the existing WeMind platform to detect and analyze potential fake Twitter accounts using AI-powered analysis.

## Features

- **AI-Powered Detection**: Uses a fine-tuned BERT model to analyze account descriptions and identify fake accounts
- **Pattern Recognition**: Detects common impersonation patterns and suspicious behavior
- **Twitter API Integration**: Searches for potential fake accounts on Twitter
- **Real-time Analysis**: Provides instant risk assessment and recommendations
- **Admin Dashboard**: Full integration with the existing admin interface

## Setup Instructions

### 1. Install Python Dependencies

```bash
cd fake_acc
pip install -r requirements.txt
```

### 2. Set Up Twitter API Credentials

Create a `twitter_credentials.json` file in the `fake_acc` directory:

```json
{
    "api_key": "your_twitter_api_key",
    "api_secret": "your_twitter_api_secret",
    "access_token": "your_access_token",
    "access_token_secret": "your_access_token_secret",
    "bearer_token": "your_bearer_token"
}
```

Or set environment variables:
- `TWITTER_API_KEY`
- `TWITTER_API_SECRET`
- `TWITTER_ACCESS_TOKEN`
- `TWITTER_ACCESS_TOKEN_SECRET`
- `TWITTER_BEARER_TOKEN`

### 3. Start the Server

```bash
npm start
```

### 4. Access the Admin Dashboard

1. Login as an admin user
2. Navigate to "Fake Account Detection" in the sidebar
3. The system will automatically check the detector status

## Usage

### Manual Account Analysis

1. Enter the Twitter username, display name, and description
2. Click "Analyze Account"
3. View the detailed analysis results including:
   - Risk assessment
   - ML prediction confidence
   - Pattern analysis
   - Recommendations

### Twitter Search

1. Enter a search query (e.g., celebrity name)
2. Set maximum results (default: 50)
3. Click "Search Accounts"
4. View found accounts and their risk assessments

### Batch Analysis

Use the API endpoint to analyze multiple accounts at once:

```bash
POST /api/admin/analyze-twitter-accounts-batch
{
    "accounts": [
        {
            "username": "user1",
            "name": "User One",
            "description": "Account description..."
        }
    ]
}
```

## API Endpoints

### Get Detector Status
```
GET /api/admin/fake-account-detector-status
```

### Analyze Single Account
```
POST /api/admin/analyze-twitter-account
{
    "username": "username",
    "name": "display_name",
    "description": "account_description"
}
```

### Analyze Multiple Accounts
```
POST /api/admin/analyze-twitter-accounts-batch
{
    "accounts": [...]
}
```

### Search Twitter Accounts
```
POST /api/admin/search-fake-accounts
{
    "query": "search_term",
    "maxResults": 50
}
```

## How It Works

### 1. Text Analysis
The system analyzes account descriptions using a fine-tuned BERT model trained on fake news detection.

### 2. Pattern Recognition
Identifies common impersonation patterns:
- Excessive capitalization
- Suspicious phrases ("official", "real", "verified")
- Verification claims without evidence
- Impersonation indicators

### 3. Risk Scoring
Combines ML predictions with pattern analysis to calculate overall risk:
- **Very High Risk**: >80% probability of being fake
- **High Risk**: 60-80% probability
- **Medium Risk**: 40-60% probability
- **Low Risk**: 20-40% probability
- **Very Low Risk**: <20% probability

### 4. Recommendations
Provides actionable recommendations based on the analysis results.

## Troubleshooting

### Common Issues

1. **Model Loading Error**
   - Ensure all Python dependencies are installed
   - Check if the model files exist in the `bert-tiny-finetuned-fake-news-detection` directory

2. **Twitter API Errors**
   - Verify your Twitter API credentials
   - Check rate limits and API permissions
   - Ensure your Twitter Developer account is active

3. **Image Upload Issues**
   - Check if the `uploads` directory exists and is writable
   - Verify file size limits (10MB max)
   - Check browser console for JavaScript errors

### Debug Mode

Run the test server to debug image upload issues:

```bash
node test-image-upload.js
```

Visit `http://localhost:4001/test` to test image upload functionality.

## File Structure

```
fake_acc/
├── fake_news_detector.py      # Core detection logic
├── twitter_integration.py     # Twitter API integration
├── fake_account_analyzer.py   # CLI interface
├── requirements.txt           # Python dependencies
└── bert-tiny-finetuned-fake-news-detection/  # Model files
    ├── config.json
    ├── pytorch_model.bin
    ├── tokenizer.json
    └── ...
```

## Security Notes

- All endpoints require admin authentication
- File uploads are validated for type and size
- Twitter API credentials should be kept secure
- Analysis results are not stored permanently

## Performance

- Single account analysis: ~1-2 seconds
- Batch analysis: ~0.5-1 second per account
- Twitter search: Depends on API rate limits
- Model loading: ~5-10 seconds on first use

## Future Enhancements

- Real-time monitoring of specific accounts
- Automated reporting of high-risk accounts
- Integration with other social media platforms
- Advanced pattern recognition using NLP
- Machine learning model retraining capabilities
