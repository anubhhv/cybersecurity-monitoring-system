// System Logger Module
class SystemLogger {
    constructor() {
        this.logs = [];
        this.maxLogs = 1000;
        this.listeners = [];
    }

    log(level, category, message, data = {}) {
        const logEntry = {
            id: Date.now() + Math.random(),
            timestamp: new Date().toISOString(),
            level: level.toUpperCase(),
            category,
            message,
            data,
            time: new Date().toLocaleTimeString()
        };
        
        this.logs.unshift(logEntry);
        
        if (this.logs.length > this.maxLogs) {
            this.logs = this.logs.slice(0, this.maxLogs);
        }
        
        this.notifyListeners(logEntry);
        this.saveToStorage();
        
        return logEntry;
    }

    info(category, message, data) {
        return this.log('INFO', category, message, data);
    }

    warning(category, message, data) {
        return this.log('WARNING', category, message, data);
    }

    critical(category, message, data) {
        return this.log('CRITICAL', category, message, data);
    }

    addListener(callback) {
        this.listeners.push(callback);
    }

    notifyListeners(logEntry) {
        this.listeners.forEach(callback => callback(logEntry));
    }

    saveToStorage() {
        try {
            // Since we can't use localStorage in artifacts, we'll keep it in memory
            // In production, this would save to localStorage or send to backend
            console.log('Log saved:', this.logs[0]);
        } catch (error) {
            console.error('Failed to save log:', error);
        }
    }

    exportLogs() {
        const logData = JSON.stringify(this.logs, null, 2);
        const blob = new Blob([logData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `system-logs-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    getLogs(filter = {}) {
        let filtered = [...this.logs];
        
        if (filter.level) {
            filtered = filtered.filter(log => log.level === filter.level);
        }
        
        if (filter.category) {
            filtered = filtered.filter(log => log.category === filter.category);
        }
        
        if (filter.limit) {
            filtered = filtered.slice(0, filter.limit);
        }
        
        return filtered;
    }

    clearLogs() {
        this.logs = [];
        this.saveToStorage();
    }
}

// Export for use in other modules
window.SystemLogger = SystemLogger;