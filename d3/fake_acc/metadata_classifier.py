import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix
import joblib
import os

class MetadataClassifier:
    """
    A metadata-based ML classifier for detecting fake accounts using tabular data.
    This classifier can be trained on various account metadata features.
    """
    
    def __init__(self, model_type='random_forest'):
        self.model_type = model_type
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_names = None
        self.is_trained = False
        
    def prepare_features(self, data):
        """
        Prepare features for training/prediction.
        Handles both numerical and categorical features.
        """
        if isinstance(data, pd.DataFrame):
            df = data.copy()
        else:
            df = pd.DataFrame(data)
            
        # Separate numerical and categorical columns
        numerical_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        categorical_cols = df.select_dtypes(include=['object', 'category']).columns.tolist()
        
        # Encode categorical variables
        for col in categorical_cols:
            if col not in self.label_encoders:
                self.label_encoders[col] = LabelEncoder()
                df[col] = self.label_encoders[col].fit_transform(df[col].astype(str))
            else:
                # Handle unseen categories during prediction
                df[col] = df[col].astype(str)
                df[col] = df[col].map(lambda x: x if x in self.label_encoders[col].classes_ else 'UNKNOWN')
                df[col] = self.label_encoders[col].transform(df[col])
        
        # Scale numerical features
        if numerical_cols:
            if not self.is_trained:
                df[numerical_cols] = self.scaler.fit_transform(df[numerical_cols])
            else:
                df[numerical_cols] = self.scaler.transform(df[numerical_cols])
        
        self.feature_names = df.columns.tolist()
        return df
    
    def train(self, X, y, test_size=0.2, random_state=42):
        """
        Train the metadata classifier on tabular account data.
        
        Args:
            X: Feature DataFrame or array
            y: Target labels (0 for real, 1 for fake)
            test_size: Proportion of data to use for testing
            random_state: Random seed for reproducibility
        """
        print("Preparing features...")
        X_processed = self.prepare_features(X)
        
        # Split the data
        X_train, X_test, y_train, y_test = train_test_split(
            X_processed, y, test_size=test_size, random_state=random_state, stratify=y
        )
        
        print(f"Training set size: {len(X_train)}")
        print(f"Test set size: {len(X_test)}")
        
        # Initialize and train the model
        if self.model_type == 'random_forest':
            self.model = RandomForestClassifier(
                n_estimators=100,
                max_depth=10,
                random_state=random_state,
                n_jobs=-1
            )
        
        print("Training model...")
        self.model.fit(X_train, y_train)
        
        # Evaluate the model
        y_pred = self.model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        
        print(f"\nModel Training Complete!")
        print(f"Accuracy: {accuracy:.4f}")
        print(f"\nClassification Report:")
        print(classification_report(y_test, y_pred, target_names=['Real', 'Fake']))
        
        self.is_trained = True
        return accuracy
    
    def predict(self, X):
        """
        Predict whether accounts are fake based on metadata.
        
        Args:
            X: Feature DataFrame or array
            
        Returns:
            Predictions (0 for real, 1 for fake)
        """
        if not self.is_trained:
            raise ValueError("Model must be trained before making predictions")
        
        X_processed = self.prepare_features(X)
        predictions = self.model.predict(X_processed)
        probabilities = self.model.predict_proba(X_processed)
        
        return predictions, probabilities
    
    def predict_single(self, account_data):
        """
        Predict a single account.
        
        Args:
            account_data: Dictionary or Series with account features
            
        Returns:
            Prediction (0 for real, 1 for fake) and confidence
        """
        if isinstance(account_data, dict):
            df = pd.DataFrame([account_data])
        else:
            df = pd.DataFrame([account_data])
        
        prediction, probabilities = self.predict(df)
        confidence = np.max(probabilities[0])
        
        return prediction[0], confidence
    
    def get_feature_importance(self):
        """
        Get feature importance scores if available.
        """
        if not self.is_trained:
            raise ValueError("Model must be trained before getting feature importance")
        
        if hasattr(self.model, 'feature_importances_'):
            importance_df = pd.DataFrame({
                'feature': self.feature_names,
                'importance': self.model.feature_importances_
            }).sort_values('importance', ascending=False)
            return importance_df
        
        return None
    
    def save_model(self, filepath):
        """
        Save the trained model and preprocessing objects.
        """
        if not self.is_trained:
            raise ValueError("Model must be trained before saving")
        
        model_data = {
            'model': self.model,
            'scaler': self.scaler,
            'label_encoders': self.label_encoders,
            'feature_names': self.feature_names,
            'model_type': self.model_type,
            'is_trained': self.is_trained
        }
        
        joblib.dump(model_data, filepath)
        print(f"Model saved to {filepath}")
    
    def load_model(self, filepath):
        """
        Load a previously trained model.
        """
        if not os.path.exists(filepath):
            raise FileNotFoundError(f"Model file not found: {filepath}")
        
        model_data = joblib.load(filepath)
        
        self.model = model_data['model']
        self.scaler = model_data['scaler']
        self.label_encoders = model_data['label_encoders']
        self.feature_names = model_data['feature_names']
        self.model_type = model_data['model_type']
        self.is_trained = model_data['is_trained']
        
        print(f"Model loaded from {filepath}")


# Example usage and training function
def train_metadata_classifier(data_path, target_column, save_path=None):
    """
    Helper function to train a metadata classifier from a CSV file.
    
    Args:
        data_path: Path to CSV file with account data
        target_column: Name of the target column (0=real, 1=fake)
        save_path: Optional path to save the trained model
    """
    # Load data
    print(f"Loading data from {data_path}")
    data = pd.read_csv(data_path)
    
    # Separate features and target
    X = data.drop(columns=[target_column])
    y = data[target_column]
    
    # Initialize and train classifier
    classifier = MetadataClassifier()
    
    # Train the model
    accuracy = classifier.train(X, y)
    
    # Save the model if path provided
    if save_path:
        classifier.save_model(save_path)
    
    return classifier, accuracy


if __name__ == "__main__":
    # Example usage
    print("Metadata-based ML Classifier for Fake Account Detection")
    print("=" * 60)
    
    # This is a placeholder - you would need actual account data
    print("\nTo use this classifier:")
    print("1. Prepare your account data in CSV format")
    print("2. Call train_metadata_classifier() with your data")
    print("3. Use the trained model to predict new accounts")
    
    # Example of expected data structure:
    example_features = {
        'account_age_days': 30,
        'followers_count': 150,
        'following_count': 200,
        'posts_count': 25,
        'verified': False,
        'has_profile_pic': True,
        'has_description': True,
        'description_length': 45,
        'username_length': 12,
        'is_private': False
    }
    
    print(f"\nExample features: {example_features}")
