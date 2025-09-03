# VIP NLP Model Testing Guide

## Overview
This guide provides step-by-step instructions to test the VIP NLP model for threat assessment and emotion analysis.

## Prerequisites
- Python 3.8+ installed
- Internet connection (for downloading models)
- Required packages installed (see requirements.txt)

## Testing Steps

### Step 1: Test Basic Functionality (No Internet Required)
First, test the core functionality without downloading heavy models:

```bash
python pipeline/test_simple.py
```

**Expected Output:**
- Should process 5 sample texts
- Show threat assessment levels (GREEN/YELLOW/RED)
- Display sentiment analysis results
- No errors should occur

### Step 2: Test Model Downloads
Test if models can be downloaded successfully:

```bash
python fix_models.py
```

**Expected Output:**
- Should download emotion analysis model
- Should download translation model
- Should show test results for both models
- If successful, proceed to Step 3
- If failed, use Step 4 (offline mode)

### Step 3: Test Full Model (With Internet)
If models downloaded successfully, test the complete pipeline:

```bash
python pipeline/run_local.py
```

**Expected Output:**
- Should download and load translation model
- Should download and load emotion analysis model
- Should process Kannada and English texts
- Should show detailed threat assessment results

### Step 4: Test with Custom Data
Create your own test data:

1. Create a file `data/samples.txt` with your test texts (one per line)
2. Run the model:
   ```bash
   python pipeline/run_local.py
   ```

### Step 5: Test Individual Components
Test each component separately:

#### Test Threat Assessment Only:
```python
python -c "
import sys; sys.path.append('.')
from tools.threat_assessor import assess_threat
result = assess_threat('I hate this person', 'negative', [{'label': 'anger', 'score': 0.8}])
print(result)
"
```

#### Test Text Cleaning:
```python
python -c "
import sys; sys.path.append('.')
from pipeline.test_simple import clean_text
result = clean_text('Check this out: https://example.com @user #hashtag :)')
print(result)
"
```

## Troubleshooting

### Network Issues
If you get network errors:
1. Check your internet connection
2. Try using a VPN if Hugging Face is blocked
3. Use the simplified version: `python pipeline/test_simple.py`

### Model Download Failures
If models fail to download:
1. Clear Hugging Face cache: `rm -rf ~/.cache/huggingface/`
2. Try again with `python fix_models.py`
3. Use offline mode with `python pipeline/test_simple.py`

### Import Errors
If you get import errors:
1. Make sure you're in the project root directory
2. Check that all files are present
3. Verify Python path is set correctly

## Expected Results

### Threat Assessment Levels:
- **GREEN**: No threat detected
- **YELLOW**: Potential concern (negative sentiment, hostile emotions)
- **RED**: High threat (violent keywords, incitement with negative tone)

### Sample Output:
```json
{
  "original_text": "We should boycott this VIP!!",
  "cleaned_text": "We should boycott this VIP!!",
  "translated_text": "We should boycott this VIP!!",
  "sentiment": {
    "label": "negative",
    "score": 0.7
  },
  "top_emotions": [
    {
      "label": "anger",
      "score": 0.6
    }
  ],
  "threat": {
    "level": "YELLOW",
    "reason": "Negative or hostile emotion",
    "signals": {
      "violent_keyword": false,
      "incitement_keyword": true,
      "anger_boost": true,
      "fear_boost": false
    }
  }
}
```

## Performance Notes
- First run will be slow due to model downloads
- Subsequent runs will be faster (models cached)
- CPU-only mode is slower than GPU mode
- Translation model is ~300MB, emotion model is ~500MB

## Next Steps
After successful testing:
1. Integrate with your application
2. Customize threat detection rules in `tools/threat_assessor.py`
3. Add more languages to translation model
4. Fine-tune emotion analysis for your domain
