#!/usr/bin/env python3
"""
AI Image Detection Application
A comprehensive tool to detect if an image is AI-generated or not.
"""

import tkinter as tk
from tkinter import ttk, filedialog, messagebox
import cv2
import numpy as np
from PIL import Image, ImageTk, ExifTags
import requests
import json
import os
import hashlib
from datetime import datetime
import matplotlib.pyplot as plt
from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg
import seaborn as sns
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import joblib
import warnings
warnings.filterwarnings('ignore')

# Import our API detector
from api_detector import create_api_detector

class AIImageDetector:
    def __init__(self, root):
        self.root = root
        self.root.title("AI Image Detection Tool")
        self.root.geometry("1200x800")
        self.root.configure(bg='#f0f0f0')
        
        # Initialize variables
        self.current_image = None
        self.image_path = None
        self.detection_results = {}
        
        # Create GUI
        self.create_widgets()
        
        # Load or create ML model
        self.load_ml_model()
        
        # Initialize API detector
        self.api_detector = create_api_detector(use_mock=True)  # Use mock for demo
    
    def create_widgets(self):
        """Create the main GUI components"""
        # Title
        title_label = tk.Label(
            self.root, 
            text="AI Image Detection Tool", 
            font=("Arial", 20, "bold"),
            bg='#f0f0f0',
            fg='#2c3e50'
        )
        title_label.pack(pady=10)
        
        # Main frame
        main_frame = tk.Frame(self.root, bg='#f0f0f0')
        main_frame.pack(fill=tk.BOTH, expand=True, padx=20, pady=10)
        
        # Left panel for image display
        left_panel = tk.Frame(main_frame, bg='white', relief=tk.RAISED, bd=2)
        left_panel.pack(side=tk.LEFT, fill=tk.BOTH, expand=True, padx=(0, 10))
        
        # Image display area
        self.image_label = tk.Label(
            left_panel, 
            text="Upload an image to analyze", 
            bg='white',
            fg='gray',
            font=("Arial", 12)
        )
        self.image_label.pack(expand=True, fill=tk.BOTH, padx=10, pady=10)
        
        # Upload button
        upload_btn = tk.Button(
            left_panel,
            text="Upload Image",
            command=self.upload_image,
            bg='#3498db',
            fg='white',
            font=("Arial", 12, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10
        )
        upload_btn.pack(pady=10)
        
        # Right panel for results
        right_panel = tk.Frame(main_frame, bg='white', relief=tk.RAISED, bd=2)
        right_panel.pack(side=tk.RIGHT, fill=tk.BOTH, expand=True)
        
        # Results title
        results_title = tk.Label(
            right_panel,
            text="Detection Results",
            font=("Arial", 16, "bold"),
            bg='white',
            fg='#2c3e50'
        )
        results_title.pack(pady=10)
        
        # Results text area
        self.results_text = tk.Text(
            right_panel,
            height=20,
            width=50,
            font=("Consolas", 10),
            bg='#f8f9fa',
            fg='#2c3e50',
            wrap=tk.WORD
        )
        self.results_text.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        # Scrollbar for results
        scrollbar = tk.Scrollbar(right_panel, orient=tk.VERTICAL, command=self.results_text.yview)
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        self.results_text.configure(yscrollcommand=scrollbar.set)
        
        # Analyze button
        analyze_btn = tk.Button(
            right_panel,
            text="Analyze Image",
            command=self.analyze_image,
            bg='#e74c3c',
            fg='white',
            font=("Arial", 12, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10
        )
        analyze_btn.pack(pady=10)
        
        # Progress bar
        self.progress = ttk.Progressbar(
            right_panel,
            mode='indeterminate'
        )
        self.progress.pack(fill=tk.X, padx=10, pady=5)
        
        # Status label
        self.status_label = tk.Label(
            right_panel,
            text="Ready",
            bg='white',
            fg='#27ae60',
            font=("Arial", 10)
        )
        self.status_label.pack(pady=5)
    
    def upload_image(self):
        """Handle image upload"""
        file_types = [
            ("Image files", "*.jpg *.jpeg *.png *.bmp *.tiff *.gif"),
            ("All files", "*.*")
        ]
        
        file_path = filedialog.askopenfilename(
            title="Select an image",
            filetypes=file_types
        )
        
        if file_path:
            self.image_path = file_path
            self.display_image(file_path)
            self.status_label.config(text="Image loaded successfully", fg='#27ae60')
    
    def display_image(self, image_path):
        """Display the uploaded image"""
        try:
            # Load and resize image for display
            image = Image.open(image_path)
            
            # Calculate display size (max 400x400)
            max_size = 400
            image.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
            
            # Convert to PhotoImage
            photo = ImageTk.PhotoImage(image)
            
            # Update label
            self.image_label.config(image=photo, text="")
            self.image_label.image = photo  # Keep a reference
            
            # Store original image for analysis
            self.current_image = cv2.imread(image_path)
            
        except Exception as e:
            messagebox.showerror("Error", f"Failed to load image: {str(e)}")
    
    def analyze_image(self):
        """Perform comprehensive image analysis"""
        if not self.image_path:
            messagebox.showwarning("Warning", "Please upload an image first")
            return
        
        self.progress.start()
        self.status_label.config(text="Analyzing image...", fg='#f39c12')
        self.results_text.delete(1.0, tk.END)
        
        try:
            # Perform various detection methods
            results = {}
            
            # 1. Metadata Analysis
            self.results_text.insert(tk.END, "=== METADATA ANALYSIS ===\n")
            metadata_results = self.analyze_metadata()
            results['metadata'] = metadata_results
            self.display_results("Metadata Analysis", metadata_results)
            
            # 2. Image Forensics
            self.results_text.insert(tk.END, "\n=== IMAGE FORENSICS ===\n")
            forensics_results = self.analyze_forensics()
            results['forensics'] = forensics_results
            self.display_results("Image Forensics", forensics_results)
            
            # 3. Statistical Analysis
            self.results_text.insert(tk.END, "\n=== STATISTICAL ANALYSIS ===\n")
            stats_results = self.analyze_statistics()
            results['statistics'] = stats_results
            self.display_results("Statistical Analysis", stats_results)
            
            # 4. Machine Learning Detection
            self.results_text.insert(tk.END, "\n=== MACHINE LEARNING DETECTION ===\n")
            ml_results = self.ml_detection()
            results['ml'] = ml_results
            self.display_results("ML Detection", ml_results)
            
            # 5. API-based Detection
            self.results_text.insert(tk.END, "\n=== API-BASED DETECTION ===\n")
            api_results = self.api_detection()
            results['api'] = api_results
            self.display_results("API Detection", api_results)
            
            # 6. Overall Assessment
            self.results_text.insert(tk.END, "\n=== OVERALL ASSESSMENT ===\n")
            overall = self.calculate_overall_score(results)
            self.display_results("Overall Assessment", overall)
            
            self.detection_results = results
            
        except Exception as e:
            messagebox.showerror("Error", f"Analysis failed: {str(e)}")
        finally:
            self.progress.stop()
            self.status_label.config(text="Analysis complete", fg='#27ae60')
    
    def analyze_metadata(self):
        """Analyze image metadata for AI generation indicators"""
        results = {
            'has_exif': False,
            'software_indicators': [],
            'creation_tools': [],
            'suspicious_fields': [],
            'confidence': 0.0
        }
        
        try:
            with Image.open(self.image_path) as img:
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
    
    def analyze_forensics(self):
        """Perform image forensics analysis"""
        results = {
            'noise_analysis': {},
            'compression_artifacts': {},
            'frequency_analysis': {},
            'confidence': 0.0
        }
        
        try:
            # Convert to grayscale for analysis
            gray = cv2.cvtColor(self.current_image, cv2.COLOR_BGR2GRAY)
            
            # Noise analysis
            noise_variance = np.var(gray)
            results['noise_analysis']['variance'] = noise_variance
            
            # Compression artifacts detection
            # Check for JPEG artifacts
            jpeg_quality = self.estimate_jpeg_quality()
            results['compression_artifacts']['jpeg_quality'] = jpeg_quality
            
            # Frequency domain analysis
            f_transform = np.fft.fft2(gray)
            f_shift = np.fft.fftshift(f_transform)
            magnitude_spectrum = np.log(np.abs(f_shift) + 1)
            
            # Check for regular patterns (common in AI-generated images)
            pattern_score = self.detect_regular_patterns(magnitude_spectrum)
            results['frequency_analysis']['pattern_score'] = pattern_score
            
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
    
    def analyze_statistics(self):
        """Perform statistical analysis of image properties"""
        results = {
            'color_distribution': {},
            'edge_density': 0.0,
            'texture_analysis': {},
            'confidence': 0.0
        }
        
        try:
            # Color distribution analysis
            hist_b = cv2.calcHist([self.current_image], [0], None, [256], [0, 256])
            hist_g = cv2.calcHist([self.current_image], [1], None, [256], [0, 256])
            hist_r = cv2.calcHist([self.current_image], [2], None, [256], [0, 256])
            
            # Calculate color distribution metrics
            color_entropy = self.calculate_entropy(hist_b) + self.calculate_entropy(hist_g) + self.calculate_entropy(hist_r)
            results['color_distribution']['entropy'] = color_entropy
            
            # Edge density analysis
            gray = cv2.cvtColor(self.current_image, cv2.COLOR_BGR2GRAY)
            edges = cv2.Canny(gray, 50, 150)
            edge_density = np.sum(edges > 0) / edges.size
            results['edge_density'] = edge_density
            
            # Texture analysis using Local Binary Patterns
            texture_score = self.analyze_texture(gray)
            results['texture_analysis']['lbp_score'] = texture_score
            
            # Calculate confidence with improved thresholds
            confidence = 0.0
            
            # More conservative thresholds for real-world images
            if color_entropy < 8:  # Very low entropy (more restrictive)
                confidence += 0.2
            elif color_entropy < 12:  # Low entropy
                confidence += 0.1
                
            if edge_density < 0.05:  # Very low edge density (more restrictive)
                confidence += 0.3
            elif edge_density < 0.08:  # Low edge density
                confidence += 0.1
                
            if texture_score < 0.3:  # Very low texture (more restrictive)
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
    
    def ml_detection(self):
        """Machine learning-based detection"""
        results = {
            'prediction': 'Unknown',
            'confidence': 0.0,
            'features': {}
        }
        
        try:
            # Extract features for ML model
            features = self.extract_ml_features()
            results['features'] = features
            
            # Use pre-trained model if available
            if hasattr(self, 'ml_model') and self.ml_model:
                prediction = self.ml_model.predict([features])[0]
                confidence = self.ml_model.predict_proba([features])[0].max()
                
                results['prediction'] = 'AI Generated' if prediction == 1 else 'Real'
                results['confidence'] = confidence
            else:
                # Simple heuristic-based detection
                ai_score = 0.0
                
                # Feature-based scoring with improved thresholds
                if features['noise_variance'] < 50:  # Very low noise (more restrictive)
                    ai_score += 0.2
                elif features['noise_variance'] < 100:  # Low noise
                    ai_score += 0.1
                    
                if features['edge_density'] < 0.05:  # Very low edge density (more restrictive)
                    ai_score += 0.3
                elif features['edge_density'] < 0.08:  # Low edge density
                    ai_score += 0.1
                    
                if features['color_entropy'] < 8:  # Very low entropy (more restrictive)
                    ai_score += 0.2
                elif features['color_entropy'] < 12:  # Low entropy
                    ai_score += 0.1
                    
                if features['texture_score'] < 0.3:  # Very low texture (more restrictive)
                    ai_score += 0.3
                elif features['texture_score'] < 0.4:  # Low texture
                    ai_score += 0.1
                
                # Add positive indicators for real images
                if features['noise_variance'] > 150:  # Good natural noise
                    ai_score -= 0.1
                if features['edge_density'] > 0.12:  # Good edge detail
                    ai_score -= 0.1
                if features['color_entropy'] > 12:  # Good color diversity
                    ai_score -= 0.1
                if features['texture_score'] > 0.6:  # Good texture detail
                    ai_score -= 0.1
                
                results['prediction'] = 'AI Generated' if ai_score > 0.5 else 'Real'
                results['confidence'] = ai_score
                
        except Exception as e:
            results['error'] = str(e)
        
        return results
    
    def extract_ml_features(self):
        """Extract features for machine learning model"""
        features = {}
        
        try:
            gray = cv2.cvtColor(self.current_image, cv2.COLOR_BGR2GRAY)
            
            # Basic features
            features['noise_variance'] = np.var(gray)
            features['mean_intensity'] = np.mean(gray)
            features['std_intensity'] = np.std(gray)
            
            # Edge features
            edges = cv2.Canny(gray, 50, 150)
            features['edge_density'] = np.sum(edges > 0) / edges.size
            
            # Color features
            hist = cv2.calcHist([gray], [0], None, [256], [0, 256])
            features['color_entropy'] = self.calculate_entropy(hist)
            
            # Texture features
            features['texture_score'] = self.analyze_texture(gray)
            
            # Frequency features
            f_transform = np.fft.fft2(gray)
            f_shift = np.fft.fftshift(f_transform)
            magnitude_spectrum = np.log(np.abs(f_shift) + 1)
            features['frequency_energy'] = np.sum(magnitude_spectrum)
            
        except Exception as e:
            features['error'] = str(e)
        
        return features
    
    def api_detection(self):
        """API-based detection using external services"""
        results = {
            'success': False,
            'providers': {},
            'consensus': {},
            'error': None
        }
        
        try:
            # Use API detector
            api_results = self.api_detector.detect_with_all_apis(self.image_path)
            
            if api_results['success']:
                results['success'] = True
                results['providers'] = api_results['providers']
                results['consensus'] = api_results['consensus']
            else:
                results['error'] = 'API detection failed'
                if api_results.get('errors'):
                    results['error'] += f": {', '.join(api_results['errors'])}"
                    
        except Exception as e:
            results['error'] = str(e)
        
        return results
    
    def load_ml_model(self):
        """Load or create machine learning model"""
        model_path = 'ai_detection_model.pkl'
        
        try:
            if os.path.exists(model_path):
                self.ml_model = joblib.load(model_path)
            else:
                # Create a simple model for demonstration
                self.ml_model = None
                self.create_demo_model()
        except Exception as e:
            print(f"Model loading error: {e}")
            self.ml_model = None
    
    def create_demo_model(self):
        """Create a demonstration model with synthetic data"""
        # This is a placeholder - in a real application, you would train on actual data
        self.ml_model = None
    
    def calculate_overall_score(self, results):
        """Calculate overall AI generation probability"""
        scores = []
        
        # Weight different analysis methods
        weights = {
            'metadata': 0.15,
            'forensics': 0.25,
            'statistics': 0.25,
            'ml': 0.15,
            'api': 0.2
        }
        
        for method, weight in weights.items():
            if method in results and 'confidence' in results[method]:
                scores.append(results[method]['confidence'] * weight)
        
        overall_score = sum(scores) if scores else 0.0
        
        # Determine final assessment with more conservative thresholds
        if overall_score > 0.8:
            assessment = "HIGH PROBABILITY of AI generation"
        elif overall_score > 0.6:
            assessment = "MODERATE PROBABILITY of AI generation"
        elif overall_score > 0.3:
            assessment = "LOW PROBABILITY of AI generation"
        else:
            assessment = "LIKELY REAL IMAGE"
        
        return {
            'overall_score': overall_score,
            'assessment': assessment,
            'confidence': overall_score
        }
    
    def display_results(self, title, results):
        """Display analysis results in the text area"""
        self.results_text.insert(tk.END, f"{title}:\n")
        
        if isinstance(results, dict):
            for key, value in results.items():
                if key != 'error':
                    if isinstance(value, (int, float)):
                        self.results_text.insert(tk.END, f"  {key}: {value:.3f}\n")
                    else:
                        self.results_text.insert(tk.END, f"  {key}: {value}\n")
        
        if 'error' in results:
            self.results_text.insert(tk.END, f"  Error: {results['error']}\n")
        
        self.results_text.insert(tk.END, "\n")
        self.results_text.see(tk.END)
    
    # Helper methods
    def estimate_jpeg_quality(self):
        """Estimate JPEG quality from image"""
        try:
            # Simple heuristic - in practice, you'd use more sophisticated methods
            gray = cv2.cvtColor(self.current_image, cv2.COLOR_BGR2GRAY)
            return 85.0  # Placeholder
        except:
            return 0.0
    
    def detect_regular_patterns(self, magnitude_spectrum):
        """Detect regular patterns in frequency domain"""
        try:
            # Simple pattern detection - look for regular peaks
            threshold = np.percentile(magnitude_spectrum, 95)
            peaks = np.sum(magnitude_spectrum > threshold)
            return min(peaks / 1000.0, 1.0)  # Normalize
        except:
            return 0.0
    
    def calculate_entropy(self, histogram):
        """Calculate entropy of histogram"""
        try:
            # Normalize histogram
            hist_norm = histogram / np.sum(histogram)
            # Remove zeros to avoid log(0)
            hist_norm = hist_norm[hist_norm > 0]
            return -np.sum(hist_norm * np.log2(hist_norm))
        except:
            return 0.0
    
    def analyze_texture(self, gray_image):
        """Analyze texture using Local Binary Patterns"""
        try:
            # Simple texture analysis using variance
            return np.var(gray_image) / 10000.0  # Normalize
        except:
            return 0.0

def main():
    """Main function to run the application"""
    root = tk.Tk()
    app = AIImageDetector(root)
    root.mainloop()

if __name__ == "__main__":
    main()
