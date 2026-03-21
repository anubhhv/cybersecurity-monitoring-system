# Data Processing Utilities
import numpy as np
from datetime import datetime

class DataProcessor:
    def __init__(self):
        self.window_size = 10
        
    def process(self, metrics_list):
        """Process and clean metrics data"""
        processed = []
        
        for metrics in metrics_list:
            cleaned = self.clean_metrics(metrics)
            validated = self.validate_metrics(cleaned)
            processed.append(validated)
        
        return processed
    
    def clean_metrics(self, metrics):
        """Clean and normalize metrics"""
        cleaned = {}
        
        # Ensure all required fields exist
        required_fields = ['cpu', 'memory', 'diskIO', 'network']
        
        for field in required_fields:
            value = metrics.get(field, 0)
            # Clamp values between 0 and 100
            cleaned[field] = max(0, min(100, float(value)))
        
        # Add timestamp if not present
        if 'timestamp' not in metrics:
            cleaned['timestamp'] = datetime.now().isoformat()
        else:
            cleaned['timestamp'] = metrics['timestamp']
        
        return cleaned
    
    def validate_metrics(self, metrics):
        """Validate metrics data"""
        # Check for impossible values
        for key in ['cpu', 'memory', 'diskIO', 'network']:
            if key in metrics:
                if not (0 <= metrics[key] <= 100):
                    metrics[key] = 50  # Default to 50 if invalid
        
        return metrics
    
    def aggregate_metrics(self, metrics_list, window=10):
        """Aggregate metrics over a time window"""
        if len(metrics_list) < window:
            return metrics_list
        
        aggregated = []
        
        for i in range(0, len(metrics_list), window):
            window_data = metrics_list[i:i+window]
            
            if len(window_data) > 0:
                agg = {
                    'cpu': np.mean([m['cpu'] for m in window_data]),
                    'memory': np.mean([m['memory'] for m in window_data]),
                    'diskIO': np.mean([m['diskIO'] for m in window_data]),
                    'network': np.mean([m['network'] for m in window_data]),
                    'timestamp': window_data[-1]['timestamp']
                }
                aggregated.append(agg)
        
        return aggregated
    
    def detect_missing_data(self, metrics_list):
        """Detect missing or corrupt data points"""
        issues = []
        
        for i, metrics in enumerate(metrics_list):
            if not all(k in metrics for k in ['cpu', 'memory', 'diskIO', 'network']):
                issues.append({
                    'index': i,
                    'issue': 'missing_fields',
                    'timestamp': metrics.get('timestamp', 'unknown')
                })
        
        return issues