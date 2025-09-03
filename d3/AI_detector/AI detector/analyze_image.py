#!/usr/bin/env python3
"""
Command-line AI Image Analysis Script
Simplified version for backend integration
"""

import sys
import json
import cv2
import numpy as np
from PIL import Image, ExifTags
import os

def analyze_metadata(image_path):
    """Analyze image metadata for AI generation indicators"""
    results = {
        'has_exif': False,
        'software_indicators': [],
        'creation_tools': [],
        'suspicious_fields': [],
        'confidence': 0.0
    }
    
    try:
        with Image.open(image_path) as img:
            exif_data = img._getexif()
            
            if exif_data:
                results['has_exif'] = True
                
                for tag_id, value in exif_data.items():
                    tag = ExifTags.TAGS.get(tag_id, tag_id)
                    
                    # Check for AI generation software
                    if tag == 'Software' and value:
                        software = str(value).lower()
                        if any(ai_tool in software for ai_tool in ['dall-e', 'midjourney', 'stable diffusion', 'gpt', 'ai']):
                            results['software_indicators'].append(value)
                    
                    # Check for creation tools
                    if tag == 'Artist' and value:
                        artist = str(value).lower()
                        if any(ai_tool in artist for ai_tool in ['ai', 'generated', 'synthetic']):
                            results['creation_tools'].append(value)
                    
                    # Check for suspicious fields
                    if tag in ['Make', 'Model'] and value:
                        if 'ai' in str(value).lower() or 'generated' in str(value).lower():
                            results['suspicious_fields'].append(f"{tag}: {value}")
            
            # Calculate confidence based on indicators
            confidence = 0.0
            if not results['has_exif']:
                confidence += 0.3  # No EXIF data is suspicious
            if results['software_indicators']:
                confidence += 0.4
            if results['creation_tools']:
                confidence += 0.2
            if results['suspicious_fields']:
                confidence += 0.1
            
            results['confidence'] = min(confidence, 1.0)
            
    except Exception as e:
        results['error'] = str(e)
    
    return results

def analyze_forensics(image_path):
    """Perform image forensics analysis"""
    results = {
        'noise_analysis': {},
        'compression_artifacts': {},
        'frequency_analysis': {},
        'confidence': 0.0
    }
    
    try:
        # Load image
        image = cv2.imread(image_path)
        if image is None:
            results['error'] = 'Could not load image'
            return results
        
        # Convert to grayscale for analysis
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Noise analysis
        noise_variance = np.var(gray)
        results['noise_analysis']['variance'] = float(noise_variance)
        
        # Compression artifacts detection
        jpeg_quality = 85.0  # Placeholder
        results['compression_artifacts']['jpeg_quality'] = jpeg_quality
        
        # Frequency domain analysis
        f_transform = np.fft.fft2(gray)
        f_shift = np.fft.fftshift(f_transform)
        magnitude_spectrum = np.log(np.abs(f_shift) + 1)
        
        # Check for regular patterns (common in AI-generated images)
        threshold = np.percentile(magnitude_spectrum, 95)
        peaks = np.sum(magnitude_spectrum > threshold)
        pattern_score = min(peaks / 1000.0, 1.0)
        results['frequency_analysis']['pattern_score'] = float(pattern_score)
        
        # Calculate confidence
        confidence = 0.0
        if noise_variance < 100:  # Very low noise might indicate AI generation
            confidence += 0.3
        if jpeg_quality > 90:  # High quality might indicate AI generation
            confidence += 0.2
        if pattern_score > 0.7:  # High pattern score indicates AI generation
            confidence += 0.5
        
        results['confidence'] = min(confidence, 1.0)
        
    except Exception as e:
        results['error'] = str(e)
    
    return results

def analyze_statistics(image_path):
    """Perform statistical analysis of image properties"""
    results = {
        'color_distribution': {},
        'edge_density': 0.0,
        'texture_analysis': {},
        'confidence': 0.0
    }
    
    try:
        # Load image
        image = cv2.imread(image_path)
        if image is None:
            results['error'] = 'Could not load image'
            return results
        
        # Color distribution analysis
        hist_b = cv2.calcHist([image], [0], None, [256], [0, 256])
        hist_g = cv2.calcHist([image], [1], None, [256], [0, 256])
        hist_r = cv2.calcHist([image], [2], None, [256], [0, 256])
        
        # Calculate color distribution metrics
        def calculate_entropy(histogram):
            try:
                hist_norm = histogram / np.sum(histogram)
                hist_norm = hist_norm[hist_norm > 0]
                return -np.sum(hist_norm * np.log2(hist_norm))
            except:
                return 0.0
        
        color_entropy = calculate_entropy(hist_b) + calculate_entropy(hist_g) + calculate_entropy(hist_r)
        results['color_distribution']['entropy'] = float(color_entropy)
        
        # Edge density analysis
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 50, 150)
        edge_density = np.sum(edges > 0) / edges.size
        results['edge_density'] = float(edge_density)
        
        # Texture analysis using variance
        texture_score = np.var(gray) / 10000.0
        results['texture_analysis']['variance_score'] = float(texture_score)
        
        # Calculate confidence with improved thresholds
        confidence = 0.0
        
        # More conservative thresholds for real-world images
        if color_entropy < 8:  # Very low entropy
            confidence += 0.2
        elif color_entropy < 12:  # Low entropy
            confidence += 0.1
            
        if edge_density < 0.05:  # Very low edge density
            confidence += 0.3
        elif edge_density < 0.08:  # Low edge density
            confidence += 0.1
            
        if texture_score < 0.3:  # Very low texture
            confidence += 0.4
        elif texture_score < 0.4:  # Low texture
            confidence += 0.2
        
        # Add positive indicators for real images
        if color_entropy > 12:  # Good color diversity
            confidence -= 0.1
        if edge_density > 0.1:  # Good edge detail
            confidence -= 0.1
        if texture_score > 0.6:  # Good texture detail
            confidence -= 0.1
        
        results['confidence'] = max(0.0, min(confidence, 1.0))
        
    except Exception as e:
        results['error'] = str(e)
    
    return results

def calculate_overall_score(results):
    """Calculate overall AI generation probability"""
    scores = []
    
    # Weight different analysis methods
    weights = {
        'metadata': 0.15,
        'forensics': 0.25,
        'statistics': 0.25
    }
    
    for method, weight in weights.items():
        if method in results and 'confidence' in results[method]:
            scores.append(results[method]['confidence'] * weight)
    
    overall_score = sum(scores) if scores else 0.0
    
    # Determine final assessment
    if overall_score > 0.8:
        assessment = "HIGH PROBABILITY of AI generation"
    elif overall_score > 0.6:
        assessment = "MODERATE PROBABILITY of AI generation"
    elif overall_score > 0.3:
        assessment = "LOW PROBABILITY of AI generation"
    else:
        assessment = "LIKELY REAL IMAGE"
    
    return {
        'overall_score': float(overall_score),
        'assessment': assessment,
        'confidence': float(overall_score)
    }

def main():
    if len(sys.argv) != 3 or sys.argv[1] != '--analyze':
        print("Usage: python analyze_image.py --analyze <image_path>")
        sys.exit(1)
    
    image_path = sys.argv[2]
    
    if not os.path.exists(image_path):
        print(json.dumps({'error': 'Image file not found'}, indent=2))
        sys.exit(1)
    
    try:
        # Perform various detection methods
        results = {}
        
        # 1. Metadata Analysis
        results['metadata'] = analyze_metadata(image_path)
        
        # 2. Image Forensics
        results['forensics'] = analyze_forensics(image_path)
        
        # 3. Statistical Analysis
        results['statistics'] = analyze_statistics(image_path)
        
        # 4. Overall Assessment
        results['overall'] = calculate_overall_score(results)
        
        # Add metadata
        results['image_info'] = {
            'path': image_path,
            'filename': os.path.basename(image_path),
            'size_bytes': os.path.getsize(image_path),
            'analysis_timestamp': str(np.datetime64('now'))
        }
        
        print(json.dumps(results, indent=2))
        
    except Exception as e:
        print(json.dumps({'error': str(e)}, indent=2))
        sys.exit(1)

if __name__ == "__main__":
    main()
