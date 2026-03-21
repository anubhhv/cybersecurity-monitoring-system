# Backend Logger
import json
import os
from datetime import datetime

class BackendLogger:
    def __init__(self, log_file='logs/system_logs.json'):
        self.log_file = log_file
        self.logs = []
        self.load_logs()
        
    def log(self, level, category, message, data=None):
        """Log a message"""
        log_entry = {
            'id': f"{datetime.now().timestamp()}_{len(self.logs)}",
            'timestamp': datetime.now().isoformat(),
            'level': level.upper(),
            'category': category,
            'message': message,
            'data': data or {},
            'time': datetime.now().strftime('%H:%M:%S')
        }
        
        self.logs.append(log_entry)
        self.save_logs()
        
        # Print to console as well
        print(f"[{log_entry['time']}] {level} - {category}: {message}")
        
        return log_entry
    
    def load_logs(self):
        """Load logs from file"""
        try:
            if os.path.exists(self.log_file):
                with open(self.log_file, 'r') as f:
                    self.logs = json.load(f)
        except Exception as e:
            print(f"Failed to load logs: {e}")
            self.logs = []
    
    def save_logs(self):
        """Save logs to file"""
        try:
            os.makedirs(os.path.dirname(self.log_file), exist_ok=True)
            with open(self.log_file, 'w') as f:
                json.dump(self.logs[-1000:], f, indent=2)  # Keep last 1000 logs
        except Exception as e:
            print(f"Failed to save logs: {e}")
    
    def get_logs(self, level=None, limit=None):
        """Retrieve logs with optional filtering"""
        filtered = self.logs
        
        if level:
            filtered = [log for log in filtered if log['level'] == level.upper()]
        
        if limit:
            filtered = filtered[-limit:]
        
        return filtered
    
    def clear_logs(self):
        """Clear all logs"""
        self.logs = []
        self.save_logs()