#!/usr/bin/env python3
"""
Fake Account Analyzer - CLI interface for fake account detection
"""

import argparse
import json
import sys
import os
from pathlib import Path

# Add the current directory to Python path
sys.path.insert(0, str(Path(__file__).parent))

try:
    from fake_news_detector import CelebrityImpersonationDetector
    from twitter_integration import TwitterImpersonationDetector
except ImportError as e:
    print(f"Error importing modules: {e}")
    print("Make sure all required files are in the same directory")
    sys.exit(1)

def analyze_account_from_data(account_data):
    """Analyze account data for fake account detection"""
    try:
        # Initialize the detector
        detector = CelebrityImpersonationDetector()
        
        # Extract account information
        username = account_data.get('username', '')
        name = account_data.get('name', '')
        description = account_data.get('description', '')
        
        # Combine all text for analysis
        combined_text = f"{username} {name} {description}".strip()
        
        if not combined_text:
            return {
                "success": False,
                "error": "No text content provided for analysis"
            }
        
        # Analyze the account text
        analysis_result = detector.analyze_account_text(combined_text, username, name)
        
        # Add metadata
        result = {
            "success": True,
            "account_info": {
                "username": username,
                "name": name,
                "description": description
            },
            "analysis": analysis_result,
            "risk_assessment": {
                "overall_risk": analysis_result.get('overall_risk', 'unknown'),
                "risk_score": analysis_result.get('risk_score', 0),
                "risk_level": get_risk_level(analysis_result.get('risk_score', 0)),
                "flags": analysis_result.get('flags', []),
                "suspicious_patterns": analysis_result.get('suspicious_patterns', [])
            },
            "recommendations": generate_recommendations(analysis_result),
            "timestamp": analysis_result.get('timestamp', ''),
            "model_info": {
                "model_used": "CelebrityImpersonationDetector",
                "confidence": analysis_result.get('confidence', 0)
            }
        }
        
        return result
        
    except Exception as e:
        return {
            "success": False,
            "error": f"Analysis failed: {str(e)}",
            "traceback": str(e)
        }

def get_risk_level(risk_score):
    """Convert risk score to risk level"""
    if risk_score >= 0.8:
        return "HIGH"
    elif risk_score >= 0.6:
        return "MEDIUM"
    elif risk_score >= 0.4:
        return "LOW"
    else:
        return "VERY_LOW"

def generate_recommendations(analysis_result):
    """Generate recommendations based on analysis"""
    recommendations = []
    risk_score = analysis_result.get('risk_score', 0)
    
    if risk_score >= 0.8:
        recommendations.append("High risk account - recommend immediate investigation")
        recommendations.append("Consider reporting to platform moderators")
    elif risk_score >= 0.6:
        recommendations.append("Medium risk account - monitor closely")
        recommendations.append("Verify account authenticity through official channels")
    elif risk_score >= 0.4:
        recommendations.append("Low risk account - standard monitoring")
    else:
        recommendations.append("Very low risk - appears legitimate")
    
    # Add specific recommendations based on flags
    flags = analysis_result.get('flags', [])
    if 'celebrity_impersonation' in flags:
        recommendations.append("Potential celebrity impersonation detected")
    if 'suspicious_patterns' in flags:
        recommendations.append("Suspicious text patterns identified")
    if 'low_credibility' in flags:
        recommendations.append("Low credibility indicators present")
    
    return recommendations

def main():
    parser = argparse.ArgumentParser(description='Fake Account Analyzer')
    parser.add_argument('--status', action='store_true', help='Check detector status')
    parser.add_argument('--analyze', type=str, help='Analyze account data from JSON file')
    parser.add_argument('--test', action='store_true', help='Run test analysis')
    
    args = parser.parse_args()
    
    try:
        if args.status:
            # Check detector status
            detector = CelebrityImpersonationDetector()
            status = {
                "status": "ready",
                "model_loaded": True,
                "model_info": {
                    "model_path": detector.model_path,
                    "model_type": "BertForSequenceClassification",
                    "device": str(detector.device),
                    "tokenizer_type": "BertTokenizerFast",
                    "max_length": detector.tokenizer.model_max_length
                },
                "message": "Fake account detector is ready and operational"
            }
            print(json.dumps(status, indent=2))
            
        elif args.analyze:
            # Analyze account from JSON file
            if not os.path.exists(args.analyze):
                print(json.dumps({
                    "success": False,
                    "error": f"File not found: {args.analyze}"
                }, indent=2))
                sys.exit(1)
            
            with open(args.analyze, 'r', encoding='utf-8') as f:
                account_data = json.load(f)
            
            result = analyze_account_from_data(account_data)
            print(json.dumps(result, indent=2))
            
        elif args.test:
            # Run test analysis
            test_data = {
                "username": "@test_user",
                "name": "Test User",
                "description": "This is a test account for verification purposes"
            }
            result = analyze_account_from_data(test_data)
            print(json.dumps(result, indent=2))
            
        else:
            # Default: show help
            parser.print_help()
            
    except Exception as e:
        error_result = {
            "success": False,
            "error": f"Unexpected error: {str(e)}",
            "traceback": str(e)
        }
        print(json.dumps(error_result, indent=2))
        sys.exit(1)

if __name__ == "__main__":
    main()
