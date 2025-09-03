#!/usr/bin/env python3
"""
Twitter API Integration for Celebrity Impersonation Detection
This module provides functionality to fetch and analyze Twitter accounts in real-time.
"""

import tweepy
import pandas as pd
import json
import time
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Tuple
from fake_news_detector import CelebrityImpersonationDetector
import os

class TwitterImpersonationDetector:
    """
    Twitter API integration for detecting celebrity impersonation accounts.
    """
    
    def __init__(self, api_key: str, api_secret: str, access_token: str, 
                 access_token_secret: str, bearer_token: str = None):
        """
        Initialize Twitter API client.
        
        Args:
            api_key: Twitter API key
            api_secret: Twitter API secret
            access_token: Twitter access token
            access_token_secret: Twitter access token secret
            bearer_token: Twitter bearer token (optional, for v2 API)
        """
        self.api_key = api_key
        self.api_secret = api_secret
        self.access_token = access_token
        self.access_token_secret = access_token_secret
        self.bearer_token = bearer_token
        
        # Initialize API clients
        self.api_v1 = None
        self.api_v2 = None
        self.client = None
        
        self._authenticate()
        
        # Initialize impersonation detector
        self.detector = CelebrityImpersonationDetector()
        
        # Known celebrity names to monitor
        self.celebrity_names = [
            'Elon Musk', 'Taylor Swift', 'Cristiano Ronaldo', 'Lionel Messi',
            'Justin Bieber', 'Ariana Grande', 'Kanye West', 'Kim Kardashian',
            'Donald Trump', 'Joe Biden', 'Barack Obama', 'Bill Gates',
            'Jeff Bezos', 'Mark Zuckerberg', 'Tim Cook', 'Sundar Pichai'
        ]
        
        # Suspicious username patterns
        self.suspicious_patterns = [
            r'official', r'real', r'verified', r'authentic', r'genuine',
            r'legitimate', r'true', r'actual', r'original', r'genuine'
        ]
    
    def _authenticate(self):
        """
        Authenticate with Twitter API.
        """
        try:
            # V1.1 API authentication
            auth = tweepy.OAuthHandler(self.api_key, self.api_secret)
            auth.set_access_token(self.access_token, self.access_token_secret)
            self.api_v1 = tweepy.API(auth, wait_on_rate_limit=True)
            
            # V2 API authentication (if bearer token provided)
            if self.bearer_token:
                self.client = tweepy.Client(
                    bearer_token=self.bearer_token,
                    consumer_key=self.api_key,
                    consumer_secret=self.api_secret,
                    access_token=self.access_token,
                    access_token_secret=self.access_token_secret,
                    wait_on_rate_limit=True
                )
            
            print("✓ Twitter API authentication successful")
            
        except Exception as e:
            print(f"✗ Twitter API authentication failed: {e}")
            raise
    
    def search_celebrity_impersonators(self, celebrity_name: str, 
                                     max_results: int = 100) -> List[Dict]:
        """
        Search for potential celebrity impersonators.
        
        Args:
            celebrity_name: Name of the celebrity to search for
            max_results: Maximum number of results to return
            
        Returns:
            List of potential impersonator accounts
        """
        if not self.api_v1:
            raise ValueError("Twitter API not authenticated")
        
        suspicious_accounts = []
        
        try:
            # Search for accounts with celebrity name in username or display name
            search_queries = [
                f'"{celebrity_name}"',  # Exact name match
                f'"{celebrity_name.lower()}"',  # Lowercase
                f'"{celebrity_name.split()[0]}"',  # First name only
                f'"{celebrity_name.split()[-1]}"'  # Last name only
            ]
            
            for query in search_queries:
                try:
                    # Search users
                    users = self.api_v1.search_users(q=query, count=min(max_results, 20))
                    
                    for user in users:
                        # Check if this looks like an impersonator
                        if self._is_suspicious_account(user, celebrity_name):
                            account_info = self._extract_account_info(user)
                            suspicious_accounts.append(account_info)
                    
                    # Rate limiting
                    time.sleep(1)
                    
                except tweepy.TweepError as e:
                    print(f"Error searching for '{query}': {e}")
                    continue
            
            # Remove duplicates based on user ID
            unique_accounts = {acc['user_id']: acc for acc in suspicious_accounts}.values()
            
            return list(unique_accounts)[:max_results]
            
        except Exception as e:
            print(f"Error searching for impersonators: {e}")
            return []
    
    def _is_suspicious_account(self, user, celebrity_name: str) -> bool:
        """
        Determine if an account is suspicious based on various factors.
        
        Args:
            user: Twitter user object
            celebrity_name: Name of the celebrity
            
        Returns:
            True if account is suspicious
        """
        # Skip verified accounts
        if user.verified:
            return False
        
        # Check username patterns
        username_lower = user.screen_name.lower()
        name_lower = celebrity_name.lower()
        
        # Check if username contains celebrity name
        if name_lower in username_lower:
            # Check for suspicious additions
            for pattern in self.suspicious_patterns:
                if pattern in username_lower:
                    return True
        
        # Check display name
        if user.name and celebrity_name.lower() in user.name.lower():
            return True
        
        # Check description for suspicious content
        if user.description:
            desc_lower = user.description.lower()
            suspicious_indicators = [
                'official', 'real', 'verified', 'authentic', 'genuine',
                'this is the real', 'i am the real', 'official account'
            ]
            
            for indicator in suspicious_indicators:
                if indicator in desc_lower:
                    return True
        
        return False
    
    def _extract_account_info(self, user) -> Dict:
        """
        Extract relevant information from Twitter user object.
        
        Args:
            user: Twitter user object
            
        Returns:
            Dictionary with account information
        """
        return {
            'user_id': user.id,
            'username': user.screen_name,
            'name': user.name,
            'description': user.description,
            'location': user.location,
            'created_at': user.created_at.isoformat() if user.created_at else None,
            'followers_count': user.followers_count,
            'following_count': user.friends_count,
            'statuses_count': user.statuses_count,
            'verified': user.verified,
            'protected': user.protected,
            'profile_image_url': user.profile_image_url_https,
            'profile_banner_url': getattr(user, 'profile_banner_url', None),
            'url': user.url,
            'lang': user.lang
        }
    
    def analyze_accounts(self, accounts: List[Dict]) -> List[Dict]:
        """
        Analyze a list of accounts for impersonation.
        
        Args:
            accounts: List of account dictionaries
            
        Returns:
            List of analysis results
        """
        return self.detector.analyze_accounts_batch(
            accounts,
            text_column='description',
            username_column='username',
            name_column='name'
        )
    
    def monitor_celebrity_impersonators(self, celebrity_names: List[str] = None,
                                      max_results_per_celebrity: int = 50,
                                      save_results: bool = True) -> Dict:
        """
        Monitor multiple celebrities for impersonators.
        
        Args:
            celebrity_names: List of celebrity names to monitor
            max_results_per_celebrity: Max results per celebrity
            save_results: Whether to save results to file
            
        Returns:
            Dictionary with monitoring results
        """
        if celebrity_names is None:
            celebrity_names = self.celebrity_names
        
        all_results = {}
        timestamp = datetime.now().isoformat()
        
        print(f"Starting celebrity impersonation monitoring at {timestamp}")
        print(f"Monitoring {len(celebrity_names)} celebrities...")
        
        for celebrity in celebrity_names:
            print(f"\nSearching for impersonators of: {celebrity}")
            
            try:
                # Search for suspicious accounts
                suspicious_accounts = self.search_celebrity_impersonators(
                    celebrity, max_results_per_celebrity
                )
                
                if suspicious_accounts:
                    print(f"Found {len(suspicious_accounts)} suspicious accounts")
                    
                    # Analyze the accounts
                    analysis_results = self.analyze_accounts(suspicious_accounts)
                    
                    # Filter high-risk accounts
                    high_risk_accounts = [
                        acc for acc in analysis_results 
                        if acc['overall_risk_score'] > 0.6
                    ]
                    
                    all_results[celebrity] = {
                        'total_suspicious': len(suspicious_accounts),
                        'high_risk_count': len(high_risk_accounts),
                        'accounts': analysis_results,
                        'high_risk_accounts': high_risk_accounts
                    }
                    
                    print(f"High-risk accounts: {len(high_risk_accounts)}")
                    
                else:
                    print("No suspicious accounts found")
                    all_results[celebrity] = {
                        'total_suspicious': 0,
                        'high_risk_count': 0,
                        'accounts': [],
                        'high_risk_accounts': []
                    }
                
                # Rate limiting
                time.sleep(2)
                
            except Exception as e:
                print(f"Error monitoring {celebrity}: {e}")
                all_results[celebrity] = {
                    'error': str(e),
                    'total_suspicious': 0,
                    'high_risk_count': 0,
                    'accounts': [],
                    'high_risk_accounts': []
                }
        
        # Save results if requested
        if save_results:
            self._save_monitoring_results(all_results, timestamp)
        
        return all_results
    
    def _save_monitoring_results(self, results: Dict, timestamp: str):
        """
        Save monitoring results to file.
        
        Args:
            results: Monitoring results
            timestamp: Timestamp for filename
        """
        # Create results directory if it doesn't exist
        os.makedirs('results', exist_ok=True)
        
        # Save detailed results
        filename = f"results/celebrity_monitoring_{timestamp.replace(':', '-')}.json"
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(results, f, indent=2, ensure_ascii=False, default=str)
        
        # Save summary
        summary = {
            'timestamp': timestamp,
            'total_celebrities': len(results),
            'total_suspicious_accounts': sum(
                r.get('total_suspicious', 0) for r in results.values()
            ),
            'total_high_risk_accounts': sum(
                r.get('high_risk_count', 0) for r in results.values()
            ),
            'celebrities_with_impersonators': [
                name for name, data in results.items() 
                if data.get('total_suspicious', 0) > 0
            ]
        }
        
        summary_filename = f"results/summary_{timestamp.replace(':', '-')}.json"
        with open(summary_filename, 'w', encoding='utf-8') as f:
            json.dump(summary, f, indent=2, ensure_ascii=False, default=str)
        
        print(f"\nResults saved to:")
        print(f"  Detailed: {filename}")
        print(f"  Summary: {summary_filename}")
    
    def get_account_tweets(self, username: str, count: int = 10) -> List[Dict]:
        """
        Get recent tweets from a specific account.
        
        Args:
            username: Twitter username
            count: Number of tweets to retrieve
            
        Returns:
            List of tweet dictionaries
        """
        if not self.api_v1:
            raise ValueError("Twitter API not authenticated")
        
        try:
            tweets = self.api_v1.user_timeline(
                screen_name=username,
                count=count,
                tweet_mode='extended'
            )
            
            tweet_data = []
            for tweet in tweets:
                tweet_data.append({
                    'id': tweet.id,
                    'text': tweet.full_text,
                    'created_at': tweet.created_at.isoformat(),
                    'retweet_count': tweet.retweet_count,
                    'favorite_count': tweet.favorite_count,
                    'is_retweet': hasattr(tweet, 'retweeted_status')
                })
            
            return tweet_data
            
        except tweepy.TweepError as e:
            print(f"Error getting tweets for @{username}: {e}")
            return []
    
    def analyze_account_with_tweets(self, username: str, tweet_count: int = 10) -> Dict:
        """
        Analyze an account including its recent tweets.
        
        Args:
            username: Twitter username
            tweet_count: Number of tweets to analyze
            
        Returns:
            Comprehensive analysis including tweets
        """
        try:
            # Get account info
            user = self.api_v1.get_user(screen_name=username)
            account_info = self._extract_account_info(user)
            
            # Get recent tweets
            tweets = self.get_account_tweets(username, tweet_count)
            
            # Analyze account description
            description_analysis = self.detector.analyze_account_text(
                account_info['description'],
                account_info['username'],
                account_info['name']
            )
            
            # Analyze tweets
            tweet_analyses = []
            for tweet in tweets:
                tweet_analysis = self.detector.analyze_account_text(
                    tweet['text'],
                    username,
                    account_info['name']
                )
                tweet_analyses.append({
                    'tweet_id': tweet['id'],
                    'tweet_text': tweet['text'],
                    'analysis': tweet_analysis
                })
            
            # Calculate overall risk including tweets
            tweet_risk_scores = [t['analysis']['overall_risk_score'] for t in tweet_analyses]
            avg_tweet_risk = sum(tweet_risk_scores) / len(tweet_risk_scores) if tweet_risk_scores else 0
            
            # Weighted risk score (70% description, 30% tweets)
            overall_risk = (description_analysis['overall_risk_score'] * 0.7) + (avg_tweet_risk * 0.3)
            
            return {
                'account_info': account_info,
                'description_analysis': description_analysis,
                'tweets_analysis': tweet_analyses,
                'overall_risk_score': overall_risk,
                'overall_assessment': self.detector._get_risk_assessment(overall_risk),
                'analysis_timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            print(f"Error analyzing account @{username}: {e}")
            return {'error': str(e)}


def load_twitter_credentials(credentials_file: str = 'twitter_credentials.json') -> Dict:
    """
    Load Twitter API credentials from file.
    
    Args:
        credentials_file: Path to credentials file
        
    Returns:
        Dictionary with credentials
    """
    try:
        with open(credentials_file, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"Credentials file '{credentials_file}' not found.")
        print("Please create a file with your Twitter API credentials:")
        print("""
{
    "api_key": "your_api_key",
    "api_secret": "your_api_secret", 
    "access_token": "your_access_token",
    "access_token_secret": "your_access_token_secret",
    "bearer_token": "your_bearer_token"
}
        """)
        return None


def main():
    """
    Main demonstration function.
    """
    print("Twitter Celebrity Impersonation Detector")
    print("=" * 50)
    
    # Load credentials
    credentials = load_twitter_credentials()
    if not credentials:
        print("\nPlease set up your Twitter API credentials first.")
        return
    
    try:
        # Initialize detector
        detector = TwitterImpersonationDetector(**credentials)
        
        # Example: Monitor a few celebrities
        print("\nStarting celebrity monitoring...")
        results = detector.monitor_celebrity_impersonators(
            celebrity_names=['Elon Musk', 'Taylor Swift'],
            max_results_per_celebrity=20
        )
        
        # Display results
        for celebrity, data in results.items():
            print(f"\n{celebrity}:")
            print(f"  Suspicious accounts: {data['total_suspicious']}")
            print(f"  High-risk accounts: {data['high_risk_count']}")
            
            if data['high_risk_accounts']:
                print("  High-risk usernames:")
                for acc in data['high_risk_accounts'][:3]:  # Show top 3
                    print(f"    @{acc['username']} (Risk: {acc['overall_risk_score']:.3f})")
        
    except Exception as e:
        print(f"Error: {e}")
        print("\nMake sure your Twitter API credentials are correct and you have the necessary permissions.")


if __name__ == "__main__":
    main()
