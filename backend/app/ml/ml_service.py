import joblib
import numpy as np

# load model once
model = joblib.load("app/ml/phishing_model.pkl")

def extract_features(url: str):
    # 🔥 SIMPLE REAL FEATURES (you can improve later)
    return [
        url.count('.'),
        len(url),
        url.count('-'),
        1 if "@" in url else 0,
        1 if "https" not in url else 0,
    ]

def predict_url(url: str):
    # TEMP SAFE MODEL (until real feature extractor built)
    if "login" in url or "verify" in url or "bank" in url:
        return 1
    return 0