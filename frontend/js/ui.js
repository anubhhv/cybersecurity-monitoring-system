// UI Controller Module
class UIController {
    constructor() {
        this.charts = {};
        this.initCharts();
    }

    initCharts() {
        // Time Series Chart
        const ctx1 = document.getElementById('timeSeriesChart');
        if (ctx1) {
            this.charts.timeSeries = new Chart(ctx1, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [
                        {
                            label: 'CPU %',
                            data: [],
                            borderColor: '#7fad8f',
                            backgroundColor: 'rgba(127, 173, 143, 0.1)',
                            tension: 0.4,
                            borderWidth: 2
                        },
                        {
                            label: 'Memory %',
                            data: [],
                            borderColor: '#3b82f6',
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            tension: 0.4,
                            borderWidth: 2
                        },
                        {
                            label: 'Disk I/O %',
                            data: [],
                            borderColor: '#a78bfa',
                            backgroundColor: 'rgba(167, 139, 250, 0.1)',
                            tension: 0.4,
                            borderWidth: 2
                        },
                        {
                            label: 'Network %',
                            data: [],
                            borderColor: '#fb923c',
                            backgroundColor: 'rgba(251, 146, 60, 0.1)',
                            tension: 0.4,
                            borderWidth: 2
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    aspectRatio: 2,
                    plugins: {
                        legend: {
                            labels: { color: '#b8c5bc' }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            grid: { color: '#2d5f3f' },
                            ticks: { color: '#7fad8f' }
                        },
                        x: {
                            grid: { color: '#2d5f3f' },
                            ticks: { color: '#7fad8f', maxTicksLimit: 10 }
                        }
                    }
                }
            });
        }

        // Anomaly Chart
        const ctx2 = document.getElementById('anomalyChart');
        if (ctx2) {
            this.charts.anomaly = new Chart(ctx2, {
                type: 'bar',
                data: {
                    labels: ['Statistical', 'Entropy', 'Pattern', 'Correlation', 'Network'],
                    datasets: [{
                        label: 'Anomaly Score',
                        data: [0, 0, 0, 0, 0],
                        backgroundColor: [
                            'rgba(127, 173, 143, 0.7)',
                            'rgba(59, 130, 246, 0.7)',
                            'rgba(167, 139, 250, 0.7)',
                            'rgba(251, 146, 60, 0.7)',
                            'rgba(239, 68, 68, 0.7)'
                        ],
                        borderColor: [
                            '#7fad8f',
                            '#3b82f6',
                            '#a78bfa',
                            '#fb923c',
                            '#ef4444'
                        ],
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    aspectRatio: 2,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 50,
                            grid: { color: '#2d5f3f' },
                            ticks: { color: '#7fad8f' }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: '#7fad8f' }
                        }
                    }
                }
            });
        }
    }

    updateMetrics(metrics) {
        // Update metric values
        document.getElementById('cpuValue').textContent = `${metrics.cpu.toFixed(1)}%`;
        document.getElementById('memoryValue').textContent = `${metrics.memory.toFixed(1)}%`;
        document.getElementById('diskValue').textContent = `${metrics.diskIO.toFixed(1)}%`;
        document.getElementById('networkValue').textContent = `${metrics.network.toFixed(1)}%`;

        // Update progress bars
        document.getElementById('cpuBar').style.width = `${metrics.cpu}%`;
        document.getElementById('memoryBar').style.width = `${metrics.memory}%`;
        document.getElementById('diskBar').style.width = `${metrics.diskIO}%`;
        document.getElementById('networkBar').style.width = `${metrics.network}%`;

        // Update status
        this.updateStatus('cpuStatus', metrics.cpu);
        this.updateStatus('memoryStatus', metrics.memory);
        this.updateStatus('diskStatus', metrics.diskIO);
        this.updateStatus('networkStatus', metrics.network);
    }

    updateStatus(elementId, value) {
        const element = document.getElementById(elementId);
        if (value > 90) {
            element.textContent = 'Critical';
            element.style.color = '#ef4444';
        } else if (value > 75) {
            element.textContent = 'High';
            element.style.color = '#f59e0b';
        } else if (value > 60) {
            element.textContent = 'Elevated';
            element.style.color = '#3b82f6';
        } else {
            element.textContent = 'Normal';
            element.style.color = '#10b981';
        }
    }

    updateCharts(metricsHistory) {
        if (this.charts.timeSeries && metricsHistory.length > 0) {
            const chart = this.charts.timeSeries;
            const latest40 = metricsHistory.slice(-40);
            
            chart.data.labels = latest40.map(m => m.timestamp);
            chart.data.datasets[0].data = latest40.map(m => m.cpu);
            chart.data.datasets[1].data = latest40.map(m => m.memory);
            chart.data.datasets[2].data = latest40.map(m => m.diskIO);
            chart.data.datasets[3].data = latest40.map(m => m.network);
            
            chart.update('none');
        }
    }

    updateAnomalyChart(anomalies) {
        if (this.charts.anomaly) {
            const scores = [0, 0, 0, 0, 0];
            
            anomalies.forEach(anomaly => {
                if (anomaly.type === 'STATISTICAL_OUTLIER') scores[0] += 25;
                if (anomaly.type === 'HIGH_ENTROPY') scores[1] += 15;
                if (anomaly.type.includes('SPIKE') || anomaly.type.includes('SUSTAINED')) scores[2] += 20;
                if (anomaly.type === 'COORDINATED_ATTACK_PATTERN') scores[3] += 40;
                if (anomaly.type === 'NETWORK_INSTABILITY') scores[4] += 20;
            });
            
            this.charts.anomaly.data.datasets[0].data = scores;
            this.charts.anomaly.update('none');
        }
    }

    updateThreatBanner(assessment) {
        const banner = document.getElementById('threatBanner');
        const level = document.getElementById('threatLevel');
        const details = document.getElementById('threatDetails');
        const score = document.getElementById('threatScore');

        level.textContent = assessment.threatLevel;
        score.textContent = assessment.threatScore;

        banner.className = 'threat-banner ' + assessment.threatLevel.toLowerCase();

        if (assessment.threatLevel === 'CRITICAL') {
            details.textContent = 'IMMEDIATE ACTION REQUIRED - System under attack';
        } else if (assessment.threatLevel === 'HIGH') {
            details.textContent = 'High threat detected - Investigate immediately';
        } else if (assessment.threatLevel === 'ELEVATED') {
            details.textContent = 'Elevated threat level - Monitor closely';
        } else if (assessment.threatLevel === 'MODERATE') {
            details.textContent = 'Moderate anomalies detected';
        } else {
            details.textContent = 'System operating normally';
        }
    }

    addAlert(anomaly, timestamp) {
        const container = document.getElementById('alertsContainer');
        const alert = document.createElement('div');
        alert.className = `alert-item ${anomaly.severity.toLowerCase()}`;
        
        alert.innerHTML = `
            <div class="alert-header">
                <div class="alert-title">${anomaly.type.replace(/_/g, ' ')}</div>
                <div class="alert-time">${timestamp}</div>
            </div>
            <div class="alert-description">${anomaly.description}</div>
            <div class="alert-tags">
                <span class="alert-tag severity-${anomaly.severity.toLowerCase()}">${anomaly.severity}</span>
                <span class="alert-tag">${anomaly.metric}</span>
                ${anomaly.value ? `<span class="alert-tag">Value: ${anomaly.value}</span>` : ''}
            </div>
        `;
        
        container.insertBefore(alert, container.firstChild);
        
        // Keep only last 20 alerts
        while (container.children.length > 20) {
            container.removeChild(container.lastChild);
        }
    }

    addLogEntry(log) {
        const container = document.getElementById('logsContainer');
        const entry = document.createElement('div');
        entry.className = `log-entry ${log.level.toLowerCase()}`;
        
        entry.innerHTML = `
            <span class="log-timestamp">[${log.time}]</span>
            <span class="log-level">${log.level}</span>
            <span class="log-message">${log.category}: ${log.message}</span>
        `;
        
        container.insertBefore(entry, container.firstChild);
        
        // Keep only last 50 logs
        while (container.children.length > 50) {
            container.removeChild(container.lastChild);
        }
    }

    clearLogs() {
        const container = document.getElementById('logsContainer');
        container.innerHTML = '';
    }
}

// Export for use in other modules
window.UIController = UIController;