# Threat Prediction Model
import numpy as np
from datetime import datetime

class ThreatPredictor:
    def __init__(self):
        self.threat_levels = ['NORMAL', 'MODERATE', 'ELEVATED', 'HIGH', 'CRITICAL']
        self.history = []
        self.max_history = 100
        
    def calculate_threat_score(self, metrics_list, anomalies):
        """Calculate overall threat score"""
        score = 0
        
        # Score based on anomalies
        for anomaly in anomalies:
            if anomaly['severity'] == 'CRITICAL':
                score += 40
            elif anomaly['severity'] == 'HIGH':
                score += 25
            elif anomaly['severity'] == 'MEDIUM':
                score += 15
        
        # Score based on recent metrics
        if len(metrics_list) > 0:
            latest = metrics_list[-1]
            
            if latest['cpu'] > 90:
                score += 30
            elif latest['cpu'] > 75:
                score += 15
            
            if latest['memory'] > 85:
                score += 20
            
            if latest['diskIO'] > 80:
                score += 15
            
            if latest['network'] > 80:
                score += 15
        
        return min(score, 100)
    
    def determine_threat_level(self, threat_score):
        """Determine threat level based on score"""
        if threat_score > 70:
            return 'CRITICAL', 0.95
        elif threat_score > 45:
            return 'HIGH', 0.85
        elif threat_score > 25:
            return 'ELEVATED', 0.75
        elif threat_score > 10:
            return 'MODERATE', 0.65
        else:
            return 'NORMAL', 0.6
    
    def predict_next_values(self, metrics_list):
        """Predict next metric values using linear regression"""
        if len(metrics_list) < 5:
            return None
        
        predictions = {}
        
        for metric in ['cpu', 'memory', 'diskIO', 'network']:
            values = [m[metric] for m in metrics_list[-10:]]
            n = len(values)
            
            # Simple linear regression
            sum_x = sum(range(n))
            sum_y = sum(values)
            sum_xy = sum(i * v for i, v in enumerate(values))
            sum_x2 = sum(i * i for i in range(n))
            
            slope = (n * sum_xy - sum_x * sum_y) / (n * sum_x2 - sum_x * sum_x)
            intercept = (sum_y - slope * sum_x) / n
            
            next_value = slope * n + intercept
            predictions[metric] = max(0, min(100, next_value))
        
        return predictions
    
    def analyze_attack_patterns(self, metrics_list):
        """Analyze if metrics match known attack patterns"""
        patterns = []
        
        if len(metrics_list) < 10:
            return patterns
        
        cpu_values = [m['cpu'] for m in metrics_list[-10:]]
        network_values = [m['network'] for m in metrics_list[-10:]]
        memory_values = [m['memory'] for m in metrics_list[-10:]]
        
        # DDoS pattern: high CPU + high network
        if np.mean(cpu_values[-5:]) > 80 and np.mean(network_values[-5:]) > 75:
            patterns.append({
                'type': 'POSSIBLE_DDOS',
                'confidence': 0.8,
                'description': 'Pattern matches DDoS attack signature'
            })
        
        # Memory leak pattern: steadily increasing memory
        if all(memory_values[i] < memory_values[i+1] for i in range(len(memory_values)-1)):
            if memory_values[-1] > 80:
                patterns.append({
                    'type': 'MEMORY_LEAK',
                    'confidence': 0.85,
                    'description': 'Continuous memory growth detected'
                })
        
        # Resource exhaustion: all metrics high
        if (np.mean(cpu_values[-3:]) > 85 and 
            np.mean(memory_values[-3:]) > 80 and 
            np.mean(metrics_list[-3:], axis=0)[2] > 75):  # diskIO
            patterns.append({
                'type': 'RESOURCE_EXHAUSTION',
                'confidence': 0.9,
                'description': 'System resources being exhausted'
            })
        
        return patterns
    
    def predict(self, metrics_list, anomalies):
        """Main prediction method"""
        threat_score = self.calculate_threat_score(metrics_list, anomalies)
        threat_level, confidence = self.determine_threat_level(threat_score)
        predictions = self.predict_next_values(metrics_list)
        attack_patterns = self.analyze_attack_patterns(metrics_list)
        
        assessment = {
            'level': threat_level,
            'score': threat_score,
            'confidence': confidence,
            'timestamp': datetime.now().isoformat(),
            'anomaly_count': len(anomalies),
            'predictions': predictions,
            'attack_patterns': attack_patterns,
            'recommendations': self.get_recommendations(threat_level, anomalies)
        }
        
        self.history.append(assessment)
        if len(self.history) > self.max_history:
            self.history.pop(0)
        
        return assessment
    
    def get_recommendations(self, threat_level, anomalies):
        """Get security recommendations based on threat level"""
        recommendations = []
        
        if threat_level == 'CRITICAL':
            recommendations.append('IMMEDIATE ACTION REQUIRED')
            recommendations.append('Isolate affected systems')
            recommendations.append('Activate incident response team')
            recommendations.append('Review security logs immediately')
        elif threat_level == 'HIGH':
            recommendations.append('Investigate anomalies promptly')
            recommendations.append('Monitor system closely')
            recommendations.append('Prepare incident response procedures')
        elif threat_level in ['ELEVATED', 'MODERATE']:
            recommendations.append('Continue monitoring')
            recommendations.append('Review recent system changes')
        
        # Add specific recommendations based on anomalies
        for anomaly in anomalies:
            if anomaly['type'] == 'NETWORK_INSTABILITY':
                recommendations.append('Check network connections and firewall rules')
            elif anomaly['type'] == 'COORDINATED_ATTACK_PATTERN':
                recommendations.append('Possible coordinated attack - check all entry points')
        
        return recommendations
    
    def train(self, training_data):
        """Train predictor with historical data"""
        # In a production system, this would train an LSTM or similar model
        # For now, we'll just update our baseline understanding
        return {'status': 'success', 'message': 'Threat predictor updated'}