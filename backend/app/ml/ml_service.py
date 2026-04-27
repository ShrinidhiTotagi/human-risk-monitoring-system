import joblib
import pandas as pd
from app.ml.feature_builder import build_features
from app.ml.model_columns import MODEL_COLUMNS

model = joblib.load("app/ml/phishing_model.pkl")

def predict_url(url: str) -> int:
    features = build_features(url)
    row = {col: features.get(col, 0) for col in MODEL_COLUMNS}
    df = pd.DataFrame([row])
    return int(model.predict(df)[0])
