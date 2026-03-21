// Metrics Generator and AI Model Module
class MetricsGenerator {
    constructor() {
        this.time = 0;
        this.baseline = { cpu: 45, memory: 60, diskIO: 30, network: 20 };
        this.state = { 
            phase: 'normal', 
            counter: 0, 
            attackMode: null 
        };
    }

    generateMetrics() {
        const { phase, counter } = this.state;
        const noise = () => (Math.random() - 0.5) * 6;

        // Phase transitions
        if (phase === 'normal') {
            this.state.counter++;
            if (counter > 25 && Math.random() > 0.75) {
                this.state.phase = 'anomaly_building';
                this.state.counter = 0;
                this.state.attackMode = ['ddos', 'resource_leak', 'spike'][Math.floor(Math.random() * 3)];
            }
        } else if (phase === 'anomaly_building') {
            this.state.counter++;
            if (counter > 12) {
                this.state.phase = 'critical';
                this.state.counter = 0;
            }
        } else if (phase === 'critical') {
            this.state.counter++;
            if (counter > 8) {
                this.state.phase = 'recovery';
                this.state.counter = 0;
            }
        } else if (phase === 'recovery') {
            this.state.counter++;
            if (counter > 10) {
                this.state.phase = 'normal';
                this.state.counter = 0;
                this.state.attackMode = null;
            }
        }

        let cpu, memory, diskIO, network;

        switch (phase) {
            case 'normal':
                cpu = this.baseline.cpu + noise();
                memory = this.baseline.memory + noise();
                diskIO = this.baseline.diskIO + noise();
                network = this.baseline.network + noise();
                break;

            case 'anomaly_building':
                const buildFactor = counter / 12;
                if (this.state.attackMode === 'ddos') {
                    cpu = this.baseline.cpu + buildFactor * 35 + noise() * 2;
                    memory = this.baseline.memory + buildFactor * 20 + noise();
                    diskIO = this.baseline.diskIO + noise();
                    network = this.baseline.network + buildFactor * 50 + Math.sin(counter * 0.8) * 20;
                } else if (this.state.attackMode === 'resource_leak') {
                    cpu = this.baseline.cpu + buildFactor * 40 + noise();
                    memory = this.baseline.memory + buildFactor * 35 + noise();
                    diskIO = this.baseline.diskIO + buildFactor * 30 + noise();
                    network = this.baseline.network + noise();
                } else {
                    cpu = this.baseline.cpu + Math.sin(counter * 2) * 30 + buildFactor * 20;
                    memory = this.baseline.memory + buildFactor * 15 + noise();
                    diskIO = this.baseline.diskIO + noise() * 3;
                    network = this.baseline.network + noise();
                }
                break;

            case 'critical':
                if (this.state.attackMode === 'ddos') {
                    cpu = 88 + Math.random() * 10;
                    memory = 75 + Math.random() * 10;
                    diskIO = this.baseline.diskIO + noise() * 2;
                    network = 85 + Math.random() * 12 + Math.sin(counter * 1.5) * 8;
                } else if (this.state.attackMode === 'resource_leak') {
                    cpu = 92 + Math.random() * 7;
                    memory = 90 + Math.random() * 8;
                    diskIO = 85 + Math.random() * 10;
                    network = this.baseline.network + noise() * 2;
                } else {
                    cpu = 90 + Math.random() * 8 + Math.sin(counter * 3) * 5;
                    memory = 80 + Math.random() * 8;
                    diskIO = this.baseline.diskIO + Math.random() * 20;
                    network = this.baseline.network + noise() * 3;
                }
                break;

            case 'recovery':
                const recoverFactor = 1 - (counter / 10);
                cpu = this.baseline.cpu + recoverFactor * 45 + noise();
                memory = this.baseline.memory + recoverFactor * 30 + noise();
                diskIO = this.baseline.diskIO + recoverFactor * 25 + noise();
                network = this.baseline.network + recoverFactor * 35 + noise();
                break;
        }

        return {
            time: this.time++,
            cpu: Math.max(0, Math.min(100, cpu)),
            memory: Math.max(0, Math.min(100, memory)),
            diskIO: Math.max(0, Math.min(100, diskIO)),
            network: Math.max(0, Math.min(100, network)),
            timestamp: new Date().toLocaleTimeString(),
            date: new Date().toISOString(),
            phase
        };
    }

    getState() {
        return { ...this.state };
    }
}

// AI Anomaly Detection Model
class AnomalyDetectionModel {
    constructor() {
        this.baseline = { cpu: 45, memory: 60, diskIO: 30, network: 20 };
        this.history = [];
        this.maxHistory = 100;
        this.learningRate = 0.1;
    }

    calculateZScore(values) {
        if (values.length < 2) return { mean: 0, std: 0, latest: 0, zscore: 0 };
        
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / values.length;
        const std = Math.sqrt(variance);
        const latest = values[values.length - 1];
        const zscore = std > 0 ? Math.abs(latest - mean) / std : 0;
        
        return { mean, std, latest, zscore };
    }

    calculateEntropy(values) {
        if (values.length < 2) return 0;
        
        const diffs = values.slice(1).map((v, i) => Math.abs(v - values[i]));
        const sum = diffs.reduce((a, b) => a + b, 0);
        
        if (sum === 0) return 0;
        
        const probs = diffs.map(d => d / sum);
        return -probs.reduce((acc, p) => acc + (p > 0 ? p * Math.log2(p) : 0), 0);
    }

    detectPatterns(recentMetrics) {
        const patterns = {
            gradualIncrease: false,
            suddenSpike: false,
            oscillation: false,
            sustained: false
        };

        if (recentMetrics.length < 5) return patterns;

        const cpuValues = recentMetrics.map(m => m.cpu);
        
        // Gradual increase detection
        const increases = cpuValues.slice(1).filter((v, i) => v > cpuValues[i]).length;
        patterns.gradualIncrease = increases >= cpuValues.length * 0.7;

        // Sudden spike detection
        const maxIncrease = Math.max(...cpuValues.slice(1).map((v, i) => v - cpuValues[i]));
        patterns.suddenSpike = maxIncrease > 20;

        // Oscillation detection
        const direction = cpuValues.slice(1).map((v, i) => v > cpuValues[i] ? 1 : -1);
        const changes = direction.slice(1).filter((d, i) => d !== direction[i]).length;
        patterns.oscillation = changes >= direction.length * 0.5;

        // Sustained high usage
        patterns.sustained = cpuValues.slice(-5).every(v => v > 70);

        return patterns;
    }

    predict(recentMetrics) {
        if (recentMetrics.length < 10) {
            return { 
                threatLevel: 'NORMAL', 
                threatScore: 0,
                confidence: 0.5, 
                anomalies: [],
                predictions: {},
                patterns: {}
            };
        }

        this.history.push(...recentMetrics);
        if (this.history.length > this.maxHistory) {
            this.history = this.history.slice(-this.maxHistory);
        }

        const latest = recentMetrics[recentMetrics.length - 1];
        const anomalies = [];
        let threatScore = 0;

        // 1. Statistical anomaly detection
        const cpuValues = recentMetrics.map(m => m.cpu);
        const cpuStats = this.calculateZScore(cpuValues);
        
        if (cpuStats.zscore > 2.5) {
            anomalies.push({
                type: 'STATISTICAL_OUTLIER',
                metric: 'CPU',
                severity: cpuStats.zscore > 3.5 ? 'CRITICAL' : 'HIGH',
                value: latest.cpu.toFixed(1),
                zscore: cpuStats.zscore.toFixed(2),
                description: `CPU usage ${cpuStats.zscore.toFixed(1)}σ above normal`
            });
            threatScore += 25;
        }

        // 2. Entropy-based chaos detection
        const entropy = this.calculateEntropy(cpuValues);
        if (entropy > 2.5) {
            anomalies.push({
                type: 'HIGH_ENTROPY',
                metric: 'SYSTEM',
                severity: 'MEDIUM',
                value: entropy.toFixed(2),
                description: 'Chaotic system behavior detected'
            });
            threatScore += 15;
        }

        // 3. Pattern recognition
        const patterns = this.detectPatterns(recentMetrics);
        if (patterns.sustained) {
            anomalies.push({
                type: 'SUSTAINED_HIGH_USAGE',
                metric: 'CPU',
                severity: 'HIGH',
                description: 'Prolonged high resource usage detected'
            });
            threatScore += 30;
        }

        if (patterns.suddenSpike) {
            anomalies.push({
                type: 'SUDDEN_SPIKE',
                metric: 'CPU',
                severity: 'HIGH',
                description: 'Rapid resource consumption increase'
            });
            threatScore += 25;
        }

        // 4. Correlated metrics analysis
        const memValues = recentMetrics.map(m => m.memory);
        const diskValues = recentMetrics.map(m => m.diskIO);
        const memTrend = memValues.slice(-3).reduce((a, b) => a + b, 0) / 3 - 
                        memValues.slice(0, 3).reduce((a, b) => a + b, 0) / 3;
        const diskTrend = diskValues.slice(-3).reduce((a, b) => a + b, 0) / 3 - 
                         diskValues.slice(0, 3).reduce((a, b) => a + b, 0) / 3;

        if (memTrend > 10 && diskTrend > 15 && latest.cpu > 70) {
            anomalies.push({
                type: 'COORDINATED_ATTACK_PATTERN',
                metric: 'MULTIPLE',
                severity: 'CRITICAL',
                description: 'Multiple systems under simultaneous stress'
            });
            threatScore += 40;
        }

        // 5. Network jitter analysis
        const networkValues = recentMetrics.map(m => m.network);
        const networkVariance = networkValues.reduce((sq, n, i, arr) => {
            if (i === 0) return 0;
            return sq + Math.pow(n - arr[i - 1], 2);
        }, 0) / (networkValues.length - 1);

        if (networkVariance > 150) {
            anomalies.push({
                type: 'NETWORK_INSTABILITY',
                metric: 'NETWORK',
                severity: 'MEDIUM',
                value: networkVariance.toFixed(2),
                description: 'Unusual network traffic patterns'
            });
            threatScore += 20;
        }

        // Determine threat level
        let threatLevel = 'NORMAL';
        let confidence = 0.6;

        if (threatScore > 70) {
            threatLevel = 'CRITICAL';
            confidence = 0.95;
        } else if (threatScore > 45) {
            threatLevel = 'HIGH';
            confidence = 0.85;
        } else if (threatScore > 25) {
            threatLevel = 'ELEVATED';
            confidence = 0.75;
        } else if (threatScore > 10) {
            threatLevel = 'MODERATE';
            confidence = 0.65;
        }

        // Predict next values
        const predictNext = (values) => {
            const n = values.length;
            const sumX = values.reduce((s, _, i) => s + i, 0);
            const sumY = values.reduce((s, v) => s + v, 0);
            const sumXY = values.reduce((s, v, i) => s + i * v, 0);
            const sumX2 = values.reduce((s, _, i) => s + i * i, 0);
            const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
            const intercept = (sumY - slope * sumX) / n;
            return Math.max(0, Math.min(100, slope * n + intercept));
        };

        return {
            threatLevel,
            threatScore,
            confidence,
            anomalies,
            predictions: {
                cpu: predictNext(cpuValues),
                memory: predictNext(memValues),
                diskIO: predictNext(diskValues),
                network: predictNext(networkValues)
            },
            patterns
        };
    }
}

// Export classes
window.MetricsGenerator = MetricsGenerator;
window.AnomalyDetectionModel = AnomalyDetectionModel;