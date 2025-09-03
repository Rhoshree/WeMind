from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch
import numpy as np
import pandas as pd
from typing import Union, List, Dict, Tuple
import warnings
import re
import json
from datetime import datetime
warnings.filterwarnings('ignore')

class CelebrityImpersonationDetector:
    """
    A text-based detector for identifying fake accounts that impersonate celebrities.
    This detector can analyze account descriptions, posts, and other text content
    to identify potential impersonation attempts.
    """
    
    def __init__(self, model_path: str = "./bert-tiny-finetuned-fake-news-detection"):
        """
        Initialize the impersonation detector.
        
        Args:
            model_path: Path to the pre-trained model (local or Hugging Face hub)
        """
        self.model_path = model_path
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        
        print(f"Loading model from: {model_path}")
        print(f"Using device: {self.device}")
        
        try:
            # Load tokenizer and model
            self.tokenizer = AutoTokenizer.from_pretrained(model_path)
            self.model = AutoModelForSequenceClassification.from_pretrained(model_path)
            
            # Move model to device
            self.model.to(self.device)
            self.model.eval()
            
            print("Model loaded successfully!")
            
        except Exception as e:
            print(f"Error loading model: {e}")
            print("Please ensure the model path is correct and the model files are available.")
            raise
    
    def preprocess_text(self, text: str) -> str:
        """
        Preprocess text for analysis, with focus on social media content.
        
        Args:
            text: Input text to preprocess
            
        Returns:
            Preprocessed text
        """
        if not isinstance(text, str):
            text = str(text)
        
        # Basic text cleaning
        text = text.strip()
        text = text.replace('\n', ' ').replace('\r', ' ')
        
        # Remove extra whitespace
        text = ' '.join(text.split())
        
        # Remove excessive punctuation (common in fake accounts)
        text = re.sub(r'[!]{2,}', '!', text)
        text = re.sub(r'[?]{2,}', '?', text)
        text = re.sub(r'[.]{2,}', '.', text)
        
        return text
    
    def detect_impersonation_patterns(self, text: str, username: str = None) -> Dict:
        """
        Detect common patterns used by impersonation accounts.
        
        Args:
            text: Text content to analyze
            username: Username to check for impersonation patterns
            
        Returns:
            Dictionary with impersonation pattern analysis
        """
        patterns = {
            'excessive_caps': False,
            'suspicious_phrases': [],
            'verification_claims': False,
            'impersonation_indicators': [],
            'risk_score': 0.0
        }
        
        text_lower = text.lower()
        
        # Check for excessive capitalization
        caps_ratio = sum(1 for c in text if c.isupper()) / len(text) if text else 0
        if caps_ratio > 0.7:
            patterns['excessive_caps'] = True
            patterns['risk_score'] += 0.2
        
        # Check for suspicious phrases commonly used by impersonators
        suspicious_phrases = [
            'official account', 'real account', 'verified account',
            'this is the real', 'i am the real', 'official page',
            'authentic account', 'genuine account', 'legitimate account',
            'contact me on', 'dm me for', 'message me',
            'follow me on', 'check my other account'
        ]
        
        found_phrases = []
        for phrase in suspicious_phrases:
            if phrase in text_lower:
                found_phrases.append(phrase)
                patterns['risk_score'] += 0.15
        
        patterns['suspicious_phrases'] = found_phrases
        
        # Check for verification claims
        verification_indicators = [
            'verified', 'blue check', 'official', 'authentic',
            'real', 'genuine', 'legitimate'
        ]
        
        for indicator in verification_indicators:
            if indicator in text_lower:
                patterns['verification_claims'] = True
                patterns['risk_score'] += 0.25
                break
        
        # Check for impersonation indicators
        impersonation_indicators = [
            'i am', 'this is me', 'my real account',
            'official', 'authentic', 'genuine'
        ]
        
        found_indicators = []
        for indicator in impersonation_indicators:
            if indicator in text_lower:
                found_indicators.append(indicator)
                patterns['risk_score'] += 0.1
        
        patterns['impersonation_indicators'] = found_indicators
        
        # Cap risk score at 1.0
        patterns['risk_score'] = min(patterns['risk_score'], 1.0)
        
        return patterns
    
    def analyze_account_text(self, text: str, username: str = None, 
                           account_name: str = None) -> Dict:
        """
        Comprehensive analysis of account text content for impersonation detection.
        
        Args:
            text: Text content to analyze
            username: Username to check
            account_name: Display name to check
            
        Returns:
            Dictionary with comprehensive analysis results
        """
        # Preprocess text
        processed_text = self.preprocess_text(text)
        
        # Get misinformation prediction
        prediction, confidence = self.predict_single(text, return_probabilities=True)
        
        # Get detailed probabilities
        inputs = self.tokenizer(
            processed_text,
            truncation=True,
            padding=True,
            max_length=512,
            return_tensors="pt"
        )
        inputs = {k: v.to(self.device) for k, v in inputs.items()}
        
        with torch.no_grad():
            outputs = self.model(**inputs)
            logits = outputs.logits
            probabilities = torch.softmax(logits, dim=1)
        
        real_prob = probabilities[0][0].item()
        fake_prob = probabilities[0][1].item()
        
        # Detect impersonation patterns
        impersonation_patterns = self.detect_impersonation_patterns(text, username)
        
        # Calculate overall risk score
        ml_risk = fake_prob
        pattern_risk = impersonation_patterns['risk_score']
        overall_risk = (ml_risk * 0.7) + (pattern_risk * 0.3)
        
        result = {
            'text': text,
            'processed_text': processed_text,
            'username': username,
            'account_name': account_name,
            'analysis_timestamp': datetime.now().isoformat(),
            
            # ML Model Results
            'ml_prediction': 'FAKE' if prediction == 1 else 'REAL',
            'ml_confidence': confidence,
            'real_probability': real_prob,
            'fake_probability': fake_prob,
            'ml_risk_score': ml_risk,
            
            # Pattern Analysis
            'impersonation_patterns': impersonation_patterns,
            'pattern_risk_score': pattern_risk,
            
            # Combined Assessment
            'overall_risk_score': overall_risk,
            'overall_assessment': self._get_risk_assessment(overall_risk),
            'text_length': len(processed_text),
            
            # Recommendations
            'recommendations': self._generate_recommendations(overall_risk, impersonation_patterns)
        }
        
        return result
    
    def _get_risk_assessment(self, risk_score: float) -> str:
        """
        Convert risk score to assessment level.
        """
        if risk_score > 0.8:
            return 'VERY_HIGH_RISK'
        elif risk_score > 0.6:
            return 'HIGH_RISK'
        elif risk_score > 0.4:
            return 'MEDIUM_RISK'
        elif risk_score > 0.2:
            return 'LOW_RISK'
        else:
            return 'VERY_LOW_RISK'
    
    def _generate_recommendations(self, risk_score: float, patterns: Dict) -> List[str]:
        """
        Generate recommendations based on risk assessment.
        """
        recommendations = []
        
        if risk_score > 0.7:
            recommendations.append("High probability of impersonation - investigate further")
            recommendations.append("Consider reporting to platform")
        
        if patterns['verification_claims']:
            recommendations.append("Account claims verification without evidence")
        
        if patterns['excessive_caps']:
            recommendations.append("Excessive capitalization suggests suspicious behavior")
        
        if len(patterns['suspicious_phrases']) > 2:
            recommendations.append("Multiple suspicious phrases detected")
        
        if risk_score < 0.3:
            recommendations.append("Low risk - likely legitimate account")
        
        return recommendations
    
    def predict_single(self, text: str, return_probabilities: bool = True) -> Union[int, Tuple[int, float]]:
        """
        Predict whether a single text is misinformation.
        
        Args:
            text: Text to analyze
            return_probabilities: Whether to return confidence scores
            
        Returns:
            Prediction (0 for real, 1 for fake) and optionally confidence
        """
        # Preprocess text
        processed_text = self.preprocess_text(text)
        
        # Tokenize input
        inputs = self.tokenizer(
            processed_text,
            truncation=True,
            padding=True,
            max_length=512,
            return_tensors="pt"
        )
        
        # Move inputs to device
        inputs = {k: v.to(self.device) for k, v in inputs.items()}
        
        # Get predictions
        with torch.no_grad():
            outputs = self.model(**inputs)
            logits = outputs.logits
            probabilities = torch.softmax(logits, dim=1)
        
        # Get prediction and confidence
        prediction = torch.argmax(probabilities, dim=1).item()
        confidence = torch.max(probabilities).item()
        
        if return_probabilities:
            return prediction, confidence
        else:
            return prediction
    
    def predict_batch(self, texts: List[str], batch_size: int = 8) -> Tuple[List[int], List[float]]:
        """
        Predict multiple texts in batches.
        
        Args:
            texts: List of texts to analyze
            batch_size: Batch size for processing
            
        Returns:
            Tuple of (predictions, confidences)
        """
        predictions = []
        confidences = []
        
        # Process in batches
        for i in range(0, len(texts), batch_size):
            batch_texts = texts[i:i + batch_size]
            batch_predictions = []
            batch_confidences = []
            
            for text in batch_texts:
                pred, conf = self.predict_single(text, return_probabilities=True)
                batch_predictions.append(pred)
                batch_confidences.append(conf)
            
            predictions.extend(batch_predictions)
            confidences.extend(batch_confidences)
        
        return predictions, confidences
    
    def analyze_accounts_batch(self, accounts_data: List[Dict], 
                             text_column: str = 'description',
                             username_column: str = 'username',
                             name_column: str = 'name') -> List[Dict]:
        """
        Analyze multiple accounts in batch.
        
        Args:
            accounts_data: List of dictionaries with account information
            text_column: Key for text content
            username_column: Key for username
            name_column: Key for display name
            
        Returns:
            List of analysis results
        """
        results = []
        
        print(f"Analyzing {len(accounts_data)} accounts...")
        
        for idx, account in enumerate(accounts_data):
            try:
                text = account.get(text_column, '')
                username = account.get(username_column, '')
                name = account.get(name_column, '')
                
                analysis = self.analyze_account_text(text, username, name)
                results.append(analysis)
                
                if (idx + 1) % 100 == 0:
                    print(f"Processed {idx + 1}/{len(accounts_data)} accounts...")
                    
            except Exception as e:
                print(f"Error processing account at index {idx}: {e}")
                continue
        
        print("Analysis complete!")
        return results
    
    def save_analysis_results(self, results: List[Dict], output_path: str):
        """
        Save analysis results to a JSON file.
        
        Args:
            results: List of analysis result dictionaries
            output_path: Path to save the JSON file
        """
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(results, f, indent=2, ensure_ascii=False, default=str)
        
        print(f"Results saved to: {output_path}")
    
    def get_model_info(self) -> Dict:
        """
        Get information about the loaded model.
        
        Returns:
            Dictionary with model information
        """
        info = {
            'model_path': self.model_path,
            'model_type': type(self.model).__name__,
            'device': str(self.device),
            'tokenizer_type': type(self.tokenizer).__name__,
            'max_length': self.tokenizer.model_max_length if hasattr(self.tokenizer, 'model_max_length') else 'Unknown',
            'vocab_size': self.tokenizer.vocab_size if hasattr(self.tokenizer, 'vocab_size') else 'Unknown'
        }
        
        return info


# Example usage and demonstration
def demonstrate_detector():
    """
    Demonstrate the impersonation detector with example texts.
    """
    print("Celebrity Impersonation Detector")
    print("=" * 50)
    
    # Initialize detector
    detector = CelebrityImpersonationDetector()
    
    # Example texts that might be used by impersonators
    example_accounts = [
        {
            'username': 'elon_musk_official',
            'name': 'Elon Musk',
            'description': 'This is the REAL Elon Musk official account! Follow me for exclusive updates!'
        },
        {
            'username': 'taylor_swift_real',
            'name': 'Taylor Swift',
            'description': 'I am the REAL Taylor Swift! This is my authentic account!'
        },
        {
            'username': 'cristiano_ronaldo_verified',
            'name': 'Cristiano Ronaldo',
            'description': 'OFFICIAL ACCOUNT! VERIFIED! Follow me for exclusive content!'
        },
        {
            'username': 'elon_musk',
            'name': 'Elon Musk',
            'description': 'SpaceX CEO, Tesla CEO, Neuralink founder. Building the future.'
        },
        {
            'username': 'taylor_swift',
            'name': 'Taylor Swift',
            'description': 'Singer-songwriter. New album out now.'
        }
    ]
    
    print("\nAnalyzing example accounts...")
    print("-" * 50)
    
    for i, account in enumerate(example_accounts, 1):
        print(f"\nAccount {i}:")
        print(f"Username: @{account['username']}")
        print(f"Name: {account['name']}")
        print(f"Description: '{account['description']}'")
        
        try:
            analysis = detector.analyze_account_text(
                account['description'], 
                account['username'], 
                account['name']
            )
            
            print(f"  ML Prediction: {analysis['ml_prediction']}")
            print(f"  ML Confidence: {analysis['ml_confidence']:.3f}")
            print(f"  Overall Risk: {analysis['overall_assessment']}")
            print(f"  Risk Score: {analysis['overall_risk_score']:.3f}")
            
            if analysis['impersonation_patterns']['suspicious_phrases']:
                print(f"  Suspicious Phrases: {', '.join(analysis['impersonation_patterns']['suspicious_phrases'])}")
            
            if analysis['recommendations']:
                print(f"  Recommendations: {analysis['recommendations'][0]}")
                
        except Exception as e:
            print(f"  Error: {e}")
    
    # Show model information
    print("\n" + "=" * 50)
    print("Model Information:")
    model_info = detector.get_model_info()
    for key, value in model_info.items():
        print(f"{key}: {value}")


if __name__ == "__main__":
    # Run demonstration
    demonstrate_detector()
