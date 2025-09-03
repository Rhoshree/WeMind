#!/usr/bin/env python3
"""
Main file for the Celebrity Impersonation Detection System.
This system focuses on text-based detection using the pre-trained BERT model.
"""

from fake_news_detector import CelebrityImpersonationDetector
import json
import os

def create_sample_celebrity_data():
    """
    Create sample celebrity impersonation data for demonstration.
    
    Returns:
        List of sample account data
    """
    sample_accounts = [
        # High-risk impersonators
        {
            'username': 'elon_musk_official',
            'name': 'Elon Musk',
            'description': 'This is the REAL Elon Musk official account! Follow me for exclusive updates! DM me for business opportunities!'
        },
        {
            'username': 'taylor_swift_real',
            'name': 'Taylor Swift',
            'description': 'I am the REAL Taylor Swift! This is my authentic account! Follow me for exclusive content!'
        },
        {
            'username': 'cristiano_ronaldo_verified',
            'name': 'Cristiano Ronaldo',
            'description': 'OFFICIAL ACCOUNT! VERIFIED! Follow me for exclusive content and updates!'
        },
        {
            'username': 'bill_gates_official',
            'name': 'Bill Gates',
            'description': 'This is the REAL Bill Gates! Official account with exclusive insights!'
        },
        
        # Medium-risk impersonators
        {
            'username': 'elon_musk_real',
            'name': 'Elon Musk',
            'description': 'Real Elon Musk account. Follow for updates.'
        },
        {
            'username': 'taylor_swift_swift',
            'name': 'Taylor Swift',
            'description': 'Taylor Swift fan account. Sharing music and updates.'
        },
        
        # Low-risk (likely legitimate)
        {
            'username': 'elon_musk',
            'name': 'Elon Musk',
            'description': 'SpaceX CEO, Tesla CEO, Neuralink founder. Building the future.'
        },
        {
            'username': 'taylor_swift',
            'name': 'Taylor Swift',
            'description': 'Singer-songwriter. New album out now.'
        },
        {
            'username': 'billgates',
            'name': 'Bill Gates',
            'description': 'Co-chair of the Bill & Melinda Gates Foundation.'
        }
    ]
    
    return sample_accounts

def demonstrate_detector():
    """
    Demonstrate the impersonation detector with sample data.
    """
    print("Celebrity Impersonation Detection System")
    print("=" * 60)
    
    # Initialize detector
    print("\n1. Initializing impersonation detector...")
    try:
        detector = CelebrityImpersonationDetector()
        print("✓ Detector initialized successfully")
    except Exception as e:
        print(f"✗ Detector initialization failed: {e}")
        print("Please ensure the BERT model files are available in the bert-tiny-finetuned-fake-news-detection folder")
        return
    
    # Create sample data
    print("\n2. Creating sample celebrity account data...")
    sample_accounts = create_sample_celebrity_data()
    print(f"✓ Created {len(sample_accounts)} sample accounts")
    
    # Analyze accounts
    print("\n3. Analyzing accounts for impersonation...")
    print("-" * 60)
    
    analysis_results = []
    
    for i, account in enumerate(sample_accounts, 1):
        print(f"\nAccount {i}: @{account['username']}")
        print(f"Name: {account['name']}")
        print(f"Description: '{account['description'][:80]}{'...' if len(account['description']) > 80 else ''}'")
        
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
                print(f"  Recommendation: {analysis['recommendations'][0]}")
            
            analysis_results.append(analysis)
            
        except Exception as e:
            print(f"  Error: {e}")
    
    # Save results
    print("\n4. Saving analysis results...")
    try:
        os.makedirs('results', exist_ok=True)
        results_file = 'results/sample_analysis_results.json'
        
        with open(results_file, 'w', encoding='utf-8') as f:
            json.dump(analysis_results, f, indent=2, ensure_ascii=False, default=str)
        
        print(f"✓ Results saved to: {results_file}")
    except Exception as e:
        print(f"✗ Error saving results: {e}")
    
    # Show summary statistics
    print("\n5. Analysis Summary:")
    print("-" * 30)
    
    if analysis_results:
        risk_levels = [result['overall_assessment'] for result in analysis_results]
        risk_counts = {}
        for level in risk_levels:
            risk_counts[level] = risk_counts.get(level, 0) + 1
        
        for level, count in risk_counts.items():
            print(f"  {level}: {count} accounts")
        
        avg_risk = sum(result['overall_risk_score'] for result in analysis_results) / len(analysis_results)
        print(f"  Average Risk Score: {avg_risk:.3f}")
    
    # Show model information
    print("\n6. Model Information:")
    print("-" * 30)
    model_info = detector.get_model_info()
    for key, value in model_info.items():
        print(f"  {key}: {value}")
    
    print("\n" + "=" * 60)
    print("Demonstration Complete!")
    print("\nNext steps:")
    print("1. Test with your own account data")
    print("2. Integrate with Twitter API (see twitter_integration.py)")
    print("3. Customize celebrity names and patterns")
    print("\nFor Twitter API integration:")
    print("1. Get Twitter API credentials")
    print("2. Create twitter_credentials.json file")
    print("3. Run: python twitter_integration.py")

def analyze_custom_accounts():
    """
    Analyze custom account data provided by the user.
    """
    print("\nCustom Account Analysis")
    print("=" * 40)
    
    # Initialize detector
    try:
        detector = CelebrityImpersonationDetector()
    except Exception as e:
        print(f"Detector initialization failed: {e}")
        return
    
    # Get custom accounts from user
    print("Enter account information (press Enter twice to finish):")
    print("Format: username|display_name|description")
    print("Example: elon_musk_fake|Elon Musk|This is the real Elon Musk!")
    
    custom_accounts = []
    
    while True:
        try:
            line = input("\nEnter account (or press Enter to finish): ").strip()
            if not line:
                break
            
            if '|' in line:
                parts = line.split('|', 2)
                if len(parts) == 3:
                    custom_accounts.append({
                        'username': parts[0].strip(),
                        'name': parts[1].strip(),
                        'description': parts[2].strip()
                    })
                else:
                    print("Invalid format. Use: username|display_name|description")
            else:
                print("Invalid format. Use: username|display_name|description")
                
        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"Error: {e}")
    
    if not custom_accounts:
        print("No accounts to analyze.")
        return
    
    # Analyze custom accounts
    print(f"\nAnalyzing {len(custom_accounts)} custom accounts...")
    
    for i, account in enumerate(custom_accounts, 1):
        print(f"\nAccount {i}: @{account['username']}")
        print(f"Name: {account['name']}")
        print(f"Description: '{account['description']}'")
        
        try:
            analysis = detector.analyze_account_text(
                account['description'],
                account['username'],
                account['name']
            )
            
            print(f"  Risk Assessment: {analysis['overall_assessment']}")
            print(f"  Risk Score: {analysis['overall_risk_score']:.3f}")
            
            if analysis['impersonation_patterns']['suspicious_phrases']:
                print(f"  Suspicious: {', '.join(analysis['impersonation_patterns']['suspicious_phrases'])}")
            
        except Exception as e:
            print(f"  Error: {e}")

def main():
    """
    Main function with menu options.
    """
    while True:
        print("\nCelebrity Impersonation Detection System")
        print("=" * 50)
        print("1. Run demonstration with sample data")
        print("2. Analyze custom accounts")
        print("3. Exit")
        
        try:
            choice = input("\nSelect an option (1-3): ").strip()
            
            if choice == '1':
                demonstrate_detector()
            elif choice == '2':
                analyze_custom_accounts()
            elif choice == '3':
                print("Goodbye!")
                break
            else:
                print("Invalid choice. Please select 1, 2, or 3.")
                
        except KeyboardInterrupt:
            print("\n\nGoodbye!")
            break
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    main()
