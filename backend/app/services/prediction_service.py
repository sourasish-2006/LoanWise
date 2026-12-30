import json
import logging
import os
from pathlib import Path

import joblib
import pandas as pd


logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).resolve().parents[3]
DEFAULT_MODEL_DIR = PROJECT_ROOT / "ml" / "models"


def get_model_dir() -> Path:
    configured = os.getenv("MODEL_DIR", "").strip()
    return Path(configured) if configured else DEFAULT_MODEL_DIR


class PredictionService:
    def __init__(self):
        self.model = None
        self.threshold = None

    def load_model(self):
        model_dir = get_model_dir()
        model_path = model_dir / "loanwise_calibrated_model.joblib"
        config_path = model_dir / "model_config.json"

        if not model_path.exists():
            raise FileNotFoundError(f"Model not found: {model_path}")
        if not config_path.exists():
            raise FileNotFoundError(f"Model config not found: {config_path}")

        self.model = joblib.load(model_path)
        with open(config_path, "r", encoding="utf-8") as file:
            config = json.load(file)

        self.threshold = float(config["threshold"])
        if not 0 < self.threshold < 1:
            raise ValueError("Invalid classification threshold")
        if config.get("not_for_real_lending") is not True:
            raise ValueError(
                "This educational model must be explicitly marked as not for real lending."
            )

        logger.info("LoanWise ML model loaded successfully (threshold=%s).", self.threshold)

    def predict(self, applicant_data: dict) -> dict:
        if self.model is None or self.threshold is None:
            raise RuntimeError("ML model is not loaded")

        input_df = pd.DataFrame([applicant_data])

        # Generate calibrated probability
        probability = self.model.predict_proba(input_df)[0][1]
        prediction = int(probability >= self.threshold)

        return {
            "prediction": prediction,
            "probability": round(float(probability), 4),
            "threshold": self.threshold,
        }


prediction_service = PredictionService()
