# AI Anomaly Detection Model
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import joblib
import os

class AnomalyDetector:
    def __init__(self):
        self.model = IsolationForest(
            contamination=0.1,
            random_state=42,
            n_estimators=100
        )
        self.scaler = StandardScaler()
        self.is_trained = False
        self.baseline = {
            'cpu': 45,
            'memory': 60,
            'diskIO': 30,
            'network': 20
        }
        
    def extract_features(self, metrics_list):
        """Extract features from metrics for ML model"""
        features = []
        
        for i, metrics in enumerate(metrics_list):
            feature_vector = [
                metrics.get('cpu', 0),
                metrics.get('memory', 0),
                metrics.get('diskIO', 0),
                metrics.get('network', 0),
            ]
            
            # Add derived features
            if i > 0:
                prev = metrics_list[i-1]
                feature_vector.extend([
                    metrics['cpu'] - prev.get('cpu', 0),  # CPU delta
                    metrics['memory'] - prev.get('memory', 0),  # Memory delta
                    metrics['diskIO'] - prev.get('diskIO', 0),  # Disk delta
                    metrics['network'] - prev.get('network', 0),  # Network delta
                ])
            else:
                feature_vector.extend([0, 0, 0, 0])
            
            # Add statistical features
            feature_vector.extend([
                abs(metrics['cpu'] - self.baseline['cpu']),
                abs(metrics['memory'] - self.baseline['memory']),
                abs(metrics['diskIO'] - self.baseline['diskIO']),
                abs(metrics['network'] - self.baseline['network']),
            ])
            
            features.append(feature_vector)
        
        return np.array(features)
    
    def calculate_entropy(self, values):
        """Calculate Shannon entropy of a value sequence"""
        if len(values) < 2:
            return 0
        
        diffs = [abs(values[i] - values[i-1]) for i in range(1, len(values))]
        total = sum(diffs)
        
        if total == 0:
            return 0
        
        probs = [d / total for d in diffs if d > 0]
        entropy = -sum(p * np.log2(p) for p in probs if p > 0)
        
        return entropy
    
    def detect_statistical_outliers(self, metrics_list):
        """Detect outliers using statistical methods"""
        anomalies = []
        
        if len(metrics_list) < 10:
            return anomalies
        
        # Extract time series
        cpu_values = [m['cpu'] for m in metrics_list]
        memory_values = [m['memory'] for m in metrics_list]
        disk_values = [m['diskIO'] for m in metrics_list]
        network_values = [m['network'] for m in metrics_list]
        
        # Calculate z-scores
        def zscore(values):
            mean = np.mean(values)
            std = np.std(values)
            if std == 0:
                return 0
            return abs((values[-1] - mean) / std)
        
        cpu_z = zscore(cpu_values)
        mem_z = zscore(memory_values)
        disk_z = zscore(disk_values)
        net_z = zscore(network_values)
        
        # Check for outliers (z-score > 2.5)
        if cpu_z > 2.5:
            anomalies.append({
                'type': 'STATISTICAL_OUTLIER',
                'metric': 'CPU',
                'severity': 'CRITICAL' if cpu_z > 3.5 else 'HIGH',
                'value': cpu_values[-1],
                'zscore': round(cpu_z, 2),
                'description': f'CPU usage {cpu_z:.1f}σ above normal'
            })
        
        if mem_z > 2.5:
            anomalies.append({
                'type': 'STATISTICAL_OUTLIER',
                'metric': 'MEMORY',
                'severity': 'CRITICAL' if mem_z > 3.5 else 'HIGH',
                'value': memory_values[-1],
                'zscore': round(mem_z, 2),
                'description': f'Memory usage {mem_z:.1f}σ above normal'
            })
        
        # Check entropy for chaotic behavior
        cpu_entropy = self.calculate_entropy(cpu_values)
        if cpu_entropy > 2.5:
            anomalies.append({
                'type': 'HIGH_ENTROPY',
                'metric': 'SYSTEM',
                'severity': 'MEDIUM',
                'value': round(cpu_entropy, 2),
                'description': 'Chaotic system behavior detected'
            })
        
        # Check for sustained high usage
        if all(v > 75 for v in cpu_values[-5:]):
            anomalies.append({
                'type': 'SUSTAINED_HIGH_USAGE',
                'metric': 'CPU',
                'severity': 'HIGH',
                'description': 'Prolonged high resource usage'
            })
        
        # Check for correlated metrics
        mem_trend = np.mean(memory_values[-3:]) - np.mean(memory_values[:3])
        disk_trend = np.mean(disk_values[-3:]) - np.mean(disk_values[:3])
        
        if mem_trend > 10 and disk_trend > 15 and cpu_values[-1] > 70:
            anomalies.append({
                'type': 'COORDINATED_ATTACK_PATTERN',
                'metric': 'MULTIPLE',
                'severity': 'CRITICAL',
                'description': 'Multiple systems under simultaneous stress'
            })
        
        # Check network jitter
        network_variance = np.var([network_values[i] - network_values[i-1] 
                                   for i in range(1, len(network_values))])
        if network_variance > 150:
            anomalies.append({
                'type': 'NETWORK_INSTABILITY',
                'metric': 'NETWORK',
                'severity': 'MEDIUM',
                'value': round(network_variance, 2),
                'description': 'Unusual network traffic patterns'
            })
        
        return anomalies
    
    def detect(self, metrics_list):
        """Main detection method"""
        if len(metrics_list) < 5:
            return []
        
        anomalies = []
        
        # Statistical detection
        stat_anomalies = self.detect_statistical_outliers(metrics_list)
        anomalies.extend(stat_anomalies)
        
        # ML-based detection (if trained)
        if self.is_trained and len(metrics_list) >= 10:
            try:
                features = self.extract_features(metrics_list[-10:])
                scaled_features = self.scaler.transform(features)
                predictions = self.model.predict(scaled_features)
                
                # -1 indicates anomaly
                if predictions[-1] == -1:
                    anomalies.append({
                        'type': 'ML_DETECTED_ANOMALY',
                        'metric': 'SYSTEM',
                        'severity': 'HIGH',
                        'description': 'Machine learning model detected abnormal pattern'
                    })
            except Exception as e:
                print(f"ML detection error: {e}")
        
        return anomalies
    
    def train(self, training_data):
        """Train the anomaly detection model"""
        if len(training_data) < 20:
            raise ValueError("Insufficient training data")
        
        features = self.extract_features(training_data)
        scaled_features = self.scaler.fit_transform(features)
        
        self.model.fit(scaled_features)
        self.is_trained = True
        
        # Save model
        os.makedirs('models/saved', exist_ok=True)
        joblib.dump(self.model, 'models/saved/anomaly_model.pkl')
        joblib.dump(self.scaler, 'models/saved/scaler.pkl')
        
        return {
            'status': 'success',
            'samples_trained': len(training_data)
        }
    
    def load_model(self):
        """Load pre-trained model"""
        try:
            self.model = joblib.load('models/saved/anomaly_model.pkl')
            self.scaler = joblib.load('models/saved/scaler.pkl')
            self.is_trained = True
            return True
        except Exception as e:
            print(f"Failed to load model: {e}")
            return False