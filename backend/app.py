from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
import os
import sys

# -------------------------
# PATH SETUP
# -------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.abspath(os.path.join(BASE_DIR, "../frontend"))
sys.path.insert(0, BASE_DIR)

# -------------------------
# IMPORTS
# -------------------------
from models.anomaly_detector import AnomalyDetector
from models.threat_predictor import ThreatPredictor
from utils.data_processor import DataProcessor
from utils.logger import BackendLogger

# -------------------------
# APP INIT (STATIC FIX)
# -------------------------
app = Flask(
    __name__,
    static_folder=FRONTEND_DIR,
    static_url_path="/"
)
CORS(app)

# -------------------------
# INIT COMPONENTS
# -------------------------
anomaly_detector = AnomalyDetector()
threat_predictor = ThreatPredictor()
data_processor = DataProcessor()
logger = BackendLogger()

os.makedirs(os.path.join(BASE_DIR, "logs"), exist_ok=True)

# -------------------------
# FRONTEND ROUTE
# -------------------------
@app.route("/")
def serve_index():
    return app.send_static_file("index.html")

# -------------------------
# API ROUTES
# -------------------------
@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "healthy",
        "service": "Cybersecurity Monitoring API",
        "timestamp": datetime.now().isoformat()
    })

@app.route("/api/metrics", methods=["POST"])
def process_metrics():
    try:
        data = request.json or {}
        metrics = data.get("metrics", [])

        if not metrics:
            return jsonify({"error": "No metrics provided"}), 400

        processed = data_processor.process(metrics)
        anomalies = anomaly_detector.detect(processed)
        threat_assessment = threat_predictor.predict(processed, anomalies)

        logger.log("INFO", "METRICS_PROCESSED", f"Processed {len(metrics)} metrics")

        if threat_assessment["level"] == "CRITICAL":
            logger.log("CRITICAL", "THREAT_DETECTED", str(threat_assessment))

        return jsonify({
            "success": True,
            "anomalies": anomalies,
            "threat_assessment": threat_assessment,
            "timestamp": datetime.now().isoformat()
        })

    except Exception as e:
        logger.log("ERROR", "PROCESSING_FAILED", str(e))
        return jsonify({"error": str(e)}), 500

@app.route("/api/logs", methods=["GET"])
def get_logs():
    try:
        logs = logger.get_logs(limit=100)
        return jsonify({
            "success": True,
            "count": len(logs),
            "logs": logs
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/logs/export", methods=["GET"])
def export_logs():
    try:
        logs = logger.get_logs()
        return jsonify({
            "success": True,
            "exported_at": datetime.now().isoformat(),
            "logs": logs
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/train", methods=["POST"])
def train_model():
    try:
        data = request.json or {}
        training_data = data.get("data", [])

        if not training_data:
            return jsonify({"error": "No training data provided"}), 400

        anomaly_detector.train(training_data)
        threat_predictor.train(training_data)

        logger.log("INFO", "MODEL_TRAINED", "Models retrained successfully")

        return jsonify({
            "success": True,
            "message": "Models trained successfully",
            "samples": len(training_data)
        })

    except Exception as e:
        logger.log("ERROR", "TRAINING_FAILED", str(e))
        return jsonify({"error": str(e)}), 500

# -------------------------
# RUN SERVER
# -------------------------
if __name__ == "__main__":
    print("🛡️ Cybersecurity Monitoring API running")
    print("🌐 Frontend: http://localhost:5000")
    print("📊 Health:   http://localhost:5000/api/health")
    app.run(host="0.0.0.0", port=5000, debug=True)
