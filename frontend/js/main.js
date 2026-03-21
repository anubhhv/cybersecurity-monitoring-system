// Main Application Controller
class CyberSecurityMonitor {
    constructor() {
        this.isRunning = false;
        this.metricsHistory = [];
        this.maxHistory = 60;
        
        // Initialize modules
        this.logger = new SystemLogger();
        this.generator = new MetricsGenerator();
        this.aiModel = new AnomalyDetectionModel();
        this.ui = new UIController();
        
        this.initEventListeners();
        this.logger.info('SYSTEM', 'Cybersecurity Monitor initialized');
    }

    initEventListeners() {
        // Toggle monitoring
        document.getElementById('toggleMonitoring').addEventListener('click', () => {
            this.toggleMonitoring();
        });

        // Export logs
        document.getElementById('exportLogs').addEventListener('click', () => {
            this.logger.exportLogs();
            this.logger.info('SYSTEM', 'Logs exported successfully');
        });

        // Clear logs
        document.getElementById('clearLogs').addEventListener('click', () => {
            this.logger.clearLogs();
            this.ui.clearLogs();
        });

        // Alert filters
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                // Filter logic would go here
            });
        });

        // Listen to log events
        this.logger.addListener((log) => {
            this.ui.addLogEntry(log);
        });
    }

    toggleMonitoring() {
        this.isRunning = !this.isRunning;
        const btn = document.getElementById('toggleMonitoring');
        
        if (this.isRunning) {
            btn.innerHTML = '<i class="fas fa-pause"></i> PAUSE MONITORING';
            btn.classList.add('btn-secondary');
            btn.classList.remove('btn-primary');
            this.startMonitoring();
            this.logger.info('SYSTEM', 'Monitoring started');
        } else {
            btn.innerHTML = '<i class="fas fa-play"></i> START MONITORING';
            btn.classList.add('btn-primary');
            btn.classList.remove('btn-secondary');
            this.logger.info('SYSTEM', 'Monitoring paused');
        }
    }

    startMonitoring() {
        if (!this.isRunning) return;

        const monitoringLoop = () => {
            if (!this.isRunning) return;

            // Generate new metrics
            const metrics = this.generator.generateMetrics();
            
            // Add to history
            this.metricsHistory.push(metrics);
            if (this.metricsHistory.length > this.maxHistory) {
                this.metricsHistory.shift();
            }

            // Update UI with current metrics
            this.ui.updateMetrics(metrics);
            this.ui.updateCharts(this.metricsHistory);

            // Run AI prediction if enough data
            if (this.metricsHistory.length >= 10) {
                const assessment = this.aiModel.predict(this.metricsHistory);
                
                // Update threat banner
                this.ui.updateThreatBanner(assessment);
                this.ui.updateAnomalyChart(assessment.anomalies);

                // Log based on threat level
                if (assessment.threatLevel === 'CRITICAL') {
                    this.logger.critical('THREAT_DETECTION', 
                        `CRITICAL THREAT - Score: ${assessment.threatScore}`, 
                        { metrics, assessment }
                    );
                    
                    // Add alerts for each anomaly
                    assessment.anomalies.forEach(anomaly => {
                        this.ui.addAlert(anomaly, metrics.timestamp);
                    });
                } else if (assessment.threatLevel === 'HIGH') {
                    this.logger.warning('THREAT_DETECTION', 
                        `HIGH threat level - Score: ${assessment.threatScore}`,
                        { assessment }
                    );
                    
                    assessment.anomalies.forEach(anomaly => {
                        this.ui.addAlert(anomaly, metrics.timestamp);
                    });
                } else if (assessment.anomalies.length > 0) {
                    this.logger.info('ANOMALY', 
                        `${assessment.anomalies.length} anomalies detected`,
                        { assessment }
                    );
                }
            }

            // Continue loop
            setTimeout(monitoringLoop, 600);
        };

        monitoringLoop();
    }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.monitor = new CyberSecurityMonitor();
    console.log('🛡️ Cybersecurity Monitoring System Ready');
});