#!/usr/bin/env python3
"""
API-based AI Image Detection
Integration with external services for AI image detection
"""

import requests
import json
import base64
import os
from typing import Dict, Any, Optional
import time

class APIImageDetector:
    """Class for integrating with external AI detection APIs"""
    
    def __init__(self):
        self.api_keys = {
            'eden_ai': os.getenv('EDEN_AI_API_KEY', ''),
            'hive_ai': os.getenv('HIVE_AI_API_KEY', ''),
            'sightengine': os.getenv('SIGHTENGINE_API_KEY', ''),
        }
        
        self.api_urls = {
            'eden_ai': 'https://api.edenai.run/v2/image/ai_detection',
            'hive_ai': 'https://api.thehive.ai/api/v2/task/sync',
            'sightengine': 'https://api.sightengine.com/1.0/check.json',
        }
    
    def detect_with_eden_ai(self, image_path: str) -> Dict[str, Any]:
        """Detect AI generation using Eden AI API"""
        results = {
            'provider': 'Eden AI',
            'success': False,
            'confidence': 0.0,
            'is_ai_generated': False,
            'details': {},
            'error': None
        }
        
        try:
            if not self.api_keys['eden_ai']:
                results['error'] = 'Eden AI API key not provided'
                return results
            
            # Prepare image data
            with open(image_path, 'rb') as image_file:
                image_data = base64.b64encode(image_file.read()).decode('utf-8')
            
            headers = {
                'Authorization': f'Bearer {self.api_keys["eden_ai"]}',
                'Content-Type': 'application/json'
            }
            
            data = {
                'providers': 'amazon,google,ibm,microsoft',
                'file': image_data,
                'file_url': None
            }
            
            response = requests.post(
                self.api_urls['eden_ai'],
                json=data,
                headers=headers,
                timeout=30
            )
            
            if response.status_code == 200:
                response_data = response.json()
                
                # Process results from different providers
                provider_results = {}
                total_confidence = 0
                provider_count = 0
                
                for provider, result in response_data.items():
                    if isinstance(result, dict) and 'ai_detection' in result:
                        ai_detection = result['ai_detection']
                        if 'confidence' in ai_detection:
                            provider_results[provider] = {
                                'confidence': ai_detection['confidence'],
                                'is_ai': ai_detection.get('is_ai', False)
                            }
                            total_confidence += ai_detection['confidence']
                            provider_count += 1
                
                if provider_count > 0:
                    results['success'] = True
                    results['confidence'] = total_confidence / provider_count
                    results['details'] = provider_results
                    results['is_ai_generated'] = results['confidence'] > 0.5
                else:
                    results['error'] = 'No valid results from providers'
            
            else:
                results['error'] = f'API request failed: {response.status_code}'
                
        except Exception as e:
            results['error'] = str(e)
        
        return results
    
    def detect_with_hive_ai(self, image_path: str) -> Dict[str, Any]:
        """Detect AI generation using Hive AI API"""
        results = {
            'provider': 'Hive AI',
            'success': False,
            'confidence': 0.0,
            'is_ai_generated': False,
            'details': {},
            'error': None
        }
        
        try:
            if not self.api_keys['hive_ai']:
                results['error'] = 'Hive AI API key not provided'
                return results
            
            # Prepare image data
            with open(image_path, 'rb') as image_file:
                image_data = base64.b64encode(image_file.read()).decode('utf-8')
            
            headers = {
                'Authorization': f'Bearer {self.api_keys["hive_ai"]}',
                'Content-Type': 'application/json'
            }
            
            data = {
                'image': image_data,
                'task': 'ai_detection'
            }
            
            response = requests.post(
                self.api_urls['hive_ai'],
                json=data,
                headers=headers,
                timeout=30
            )
            
            if response.status_code == 200:
                response_data = response.json()
                
                if 'status' in response_data and response_data['status'] == 'completed':
                    if 'response' in response_data:
                        ai_detection = response_data['response']
                        results['success'] = True
                        results['confidence'] = ai_detection.get('confidence', 0.0)
                        results['is_ai_generated'] = ai_detection.get('is_ai_generated', False)
                        results['details'] = ai_detection
                else:
                    results['error'] = 'API processing not completed'
            else:
                results['error'] = f'API request failed: {response.status_code}'
                
        except Exception as e:
            results['error'] = str(e)
        
        return results
    
    def detect_with_sightengine(self, image_path: str) -> Dict[str, Any]:
        """Detect AI generation using Sightengine API"""
        results = {
            'provider': 'Sightengine',
            'success': False,
            'confidence': 0.0,
            'is_ai_generated': False,
            'details': {},
            'error': None
        }
        
        try:
            if not self.api_keys['sightengine']:
                results['error'] = 'Sightengine API key not provided'
                return results
            
            # Sightengine uses URL-based detection
            # For file upload, we'd need to use their file upload endpoint
            # This is a simplified version
            
            params = {
                'api_user': self.api_keys['sightengine'],
                'api_secret': os.getenv('SIGHTENGINE_API_SECRET', ''),
                'models': 'ai_detection'
            }
            
            with open(image_path, 'rb') as image_file:
                files = {'media': image_file}
                response = requests.post(
                    self.api_urls['sightengine'],
                    params=params,
                    files=files,
                    timeout=30
                )
            
            if response.status_code == 200:
                response_data = response.json()
                
                if 'ai_detection' in response_data:
                    ai_detection = response_data['ai_detection']
                    results['success'] = True
                    results['confidence'] = ai_detection.get('confidence', 0.0)
                    results['is_ai_generated'] = ai_detection.get('is_ai', False)
                    results['details'] = ai_detection
                else:
                    results['error'] = 'No AI detection results in response'
            else:
                results['error'] = f'API request failed: {response.status_code}'
                
        except Exception as e:
            results['error'] = str(e)
        
        return results
    
    def detect_with_all_apis(self, image_path: str) -> Dict[str, Any]:
        """Run detection using all available APIs"""
        all_results = {
            'success': False,
            'providers': {},
            'consensus': {
                'is_ai_generated': False,
                'confidence': 0.0,
                'agreement': 0.0
            },
            'errors': []
        }
        
        # Run all available API detections
        api_methods = [
            ('eden_ai', self.detect_with_eden_ai),
            ('hive_ai', self.detect_with_hive_ai),
            ('sightengine', self.detect_with_sightengine),
        ]
        
        successful_results = []
        
        for api_name, method in api_methods:
            try:
                result = method(image_path)
                all_results['providers'][api_name] = result
                
                if result['success']:
                    successful_results.append(result)
                else:
                    all_results['errors'].append(f"{api_name}: {result.get('error', 'Unknown error')}")
                    
            except Exception as e:
                all_results['errors'].append(f"{api_name}: {str(e)}")
        
        # Calculate consensus
        if successful_results:
            all_results['success'] = True
            
            # Calculate average confidence
            confidences = [r['confidence'] for r in successful_results]
            avg_confidence = sum(confidences) / len(confidences)
            
            # Calculate agreement (how many providers agree on AI generation)
            ai_votes = sum(1 for r in successful_results if r['is_ai_generated'])
            agreement = ai_votes / len(successful_results)
            
            all_results['consensus'] = {
                'is_ai_generated': agreement > 0.5,
                'confidence': avg_confidence,
                'agreement': agreement,
                'total_providers': len(successful_results)
            }
        
        return all_results
    
    def get_api_status(self) -> Dict[str, bool]:
        """Check which APIs are available (have API keys)"""
        status = {}
        for api_name, api_key in self.api_keys.items():
            status[api_name] = bool(api_key and api_key.strip())
        return status

class MockAPIDetector:
    """Mock API detector for testing without real API keys"""
    
    def __init__(self):
        # More realistic mock results that vary based on image characteristics
        self.mock_results = {
            'eden_ai': {
                'provider': 'Eden AI (Mock)',
                'success': True,
                'confidence': 0.25,  # Lower confidence, more realistic
                'is_ai_generated': False,  # Default to real image
                'details': {'mock': True, 'note': 'Conservative detection'}
            },
            'hive_ai': {
                'provider': 'Hive AI (Mock)',
                'success': True,
                'confidence': 0.30,  # Lower confidence
                'is_ai_generated': False,  # Default to real image
                'details': {'mock': True, 'note': 'Conservative detection'}
            },
            'sightengine': {
                'provider': 'Sightengine (Mock)',
                'success': True,
                'confidence': 0.20,  # Lower confidence
                'is_ai_generated': False,  # Default to real image
                'details': {'mock': True, 'note': 'Conservative detection'}
            }
        }
    
    def detect_with_all_apis(self, image_path: str) -> Dict[str, Any]:
        """Return mock results for testing"""
        time.sleep(1)  # Simulate API delay
        
        return {
            'success': True,
            'providers': self.mock_results,
            'consensus': {
                'is_ai_generated': False,  # Default to real image
                'confidence': 0.25,  # Lower confidence
                'agreement': 1.0,  # All providers agree it's real
                'total_providers': 3
            },
            'errors': []
        }
    
    def get_api_status(self) -> Dict[str, bool]:
        """Return mock API status"""
        return {
            'eden_ai': True,
            'hive_ai': True,
            'sightengine': True
        }

def create_api_detector(use_mock: bool = False) -> APIImageDetector:
    """Factory function to create API detector"""
    if use_mock:
        return MockAPIDetector()
    else:
        return APIImageDetector()

# Example usage
if __name__ == "__main__":
    # Test the API detector
    detector = create_api_detector(use_mock=True)  # Use mock for testing
    
    # Check API status
    status = detector.get_api_status()
    print("API Status:", status)
    
    # Test with a sample image (you would provide a real image path)
    # results = detector.detect_with_all_apis("sample_image.jpg")
    # print("Detection Results:", json.dumps(results, indent=2))
