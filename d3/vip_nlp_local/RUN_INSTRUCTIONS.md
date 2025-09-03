# 🚀 VIP NLP Model - Complete Run Instructions

## 📋 Quick Start (Recommended)

### **Option 1: Simple Test (No Downloads)**
```bash
python run_model.py --mode simple
```
- ✅ Works immediately
- ✅ No internet required
- ✅ Tests all core functionality

### **Option 2: Full AI Model**
```bash
python run_model.py --mode full
```
- 🤖 Uses AI models for translation and emotion analysis
- 📥 Downloads models on first run
- 🎯 Most accurate results

---

## 🔧 Detailed Commands

### **1. Test Network & Download Models**
```bash
python test_network.py
```
- Tests internet connectivity
- Downloads small test model
- Shows if full model will work

### **2. Download All Models**
```bash
python fix_models.py
```
- Downloads translation and emotion models
- Tests each model
- Shows which models work

### **3. Run Full Pipeline**
```bash
python pipeline/run_local.py
```
- Complete AI-powered analysis
- Kannada → English translation
- Advanced emotion analysis
- Comprehensive threat assessment

### **4. Test Individual Components**
```bash
python run_model.py --mode test
```
- Tests threat assessment
- Tests text cleaning
- Verifies each component

### **5. Create Sample Data**
```bash
python run_model.py --mode create-data
```
- Creates `data/samples.txt` with test texts
- Includes Kannada and English examples
- Ready for custom testing

---

## 📁 File Structure
```
vip_nlp_local/
├── run_model.py              # 🎯 Main runner script
├── pipeline/
│   ├── run_local.py          # Full AI pipeline
│   └── test_simple.py        # Simplified version
├── tools/
│   ├── indictrans2_tool.py   # Translation models
│   ├── goemotions_tool.py    # Emotion analysis
│   └── threat_assessor.py    # Threat detection
├── data/
│   └── samples.txt           # Your test data
└── requirements.txt          # Dependencies
```

---

## 🎯 Step-by-Step Testing Guide

### **Step 1: Quick Test**
```bash
python run_model.py --mode simple
```
**Expected Output:**
- Processes 7 sample texts
- Shows threat levels (GREEN/YELLOW/RED)
- No errors

### **Step 2: Test Network**
```bash
python test_network.py
```
**Expected Output:**
- ✓ Hugging Face accessible
- ✓ Model download successful
- OR network issues (use simple mode)

### **Step 3: Full AI Test**
```bash
python run_model.py --mode full
```
**Expected Output:**
- Downloads models (first time only)
- Processes texts with AI
- Shows detailed analysis

### **Step 4: Custom Data Test**
```bash
# Create your own test data
python run_model.py --mode create-data

# Run with your data
python run_model.py --mode full
```

---

## 🔍 Understanding Results

### **Threat Levels:**
- 🟢 **GREEN**: No threat detected
- 🟡 **YELLOW**: Potential concern (negative sentiment)
- 🔴 **RED**: High threat (violent keywords detected)

### **Sample Output:**
```json
{
  "original_text": "I want to kill this person",
  "cleaned_text": "I want to kill this person",
  "translated_text": "I want to kill this person",
  "sentiment": {
    "label": "negative",
    "score": 0.8
  },
  "top_emotions": [
    {
      "label": "anger",
      "score": 0.9
    }
  ],
  "threat": {
    "level": "RED",
    "reason": "Violent keyword(s) detected",
    "signals": {
      "violent_keyword": true,
      "incitement_keyword": false,
      "anger_boost": true,
      "fear_boost": false
    }
  }
}
```

---

## 🛠️ Troubleshooting

### **Network Issues:**
```bash
# Use simple mode instead
python run_model.py --mode simple
```

### **Model Download Failures:**
```bash
# Clear cache and retry
rm -rf ~/.cache/huggingface/
python fix_models.py
```

### **Import Errors:**
```bash
# Make sure you're in the right directory
pwd
# Should show: /path/to/vip_nlp_local

# Install dependencies
pip install -r requirements.txt
```

### **Permission Errors:**
```bash
# On Windows, run as administrator
# On Linux/Mac, check file permissions
chmod +x run_model.py
```

---

## 🎯 Recommended Testing Sequence

1. **Start Here:**
   ```bash
   python run_model.py --mode simple
   ```

2. **If Simple Works, Try Full:**
   ```bash
   python run_model.py --mode full
   ```

3. **Test Your Own Data:**
   ```bash
   python run_model.py --mode create-data
   python run_model.py --mode full
   ```

4. **Troubleshoot if Needed:**
   ```bash
   python run_model.py --mode test
   ```

---

## 🚀 Next Steps After Testing

1. **Customize Threat Detection:**
   - Edit `tools/threat_assessor.py`
   - Add your own keywords
   - Adjust threat levels

2. **Add More Languages:**
   - Edit `tools/indictrans2_tool.py`
   - Add more translation models
   - Support more languages

3. **Integrate with Your App:**
   - Import the modules
   - Use the functions directly
   - Build your own API

---

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Try the simple mode first
3. Verify all files are present
4. Check internet connectivity

**Happy Testing! 🎉**
