import logging

from fastapi import APIRouter, HTTPException, Request

from app.database.db import get_application_history, save_application
from app.schemas.loan import LoanApplication, PredictionResponse


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1",
    tags=["Loan Predictions"],
)


@router.post(
    "/predict",
    response_model=PredictionResponse,
)
def predict_loan(
    application: LoanApplication,
    request: Request,
):
    service = getattr(request.app.state, "prediction_service", None)
    if service is None or service.model is None:
        raise HTTPException(
            status_code=503,
            detail="Prediction model is not ready.",
        )

    try:
        result = service.predict(application.model_dump())

        prediction = (
            "Approved"
            if result["prediction"] == 1
            else "Rejected"
        )

        application_id = save_application(
            prediction,
            result["probability"],
            result["threshold"],
        )

        logger.info(
            "Prediction stored (application_id=%d, outcome=%s).",
            application_id,
            prediction,
        )

        return {
            "application_id": application_id,
            "prediction": prediction,
            "approval_probability": result["probability"],
            "threshold": result["threshold"],
            "message": (
                "Historical approval classification "
                "generated successfully."
            ),
            "disclaimer": (
                "Educational model only. This is not a real "
                "credit decision or a prediction of loan default."
            ),
        }

    except Exception as error:
        logger.error(
            "Prediction failed with error type: %s",
            type(error).__name__,
        )
        raise HTTPException(
            status_code=500,
            detail="Prediction service encountered an error.",
        ) from error


@router.get("/history")
def application_history():
    try:
        records = get_application_history()
        return {
            "total": len(records),
            "applications": records,
        }
    except Exception as error:
        logger.error(
            "History retrieval failed with error type: %s",
            type(error).__name__,
        )
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve application history.",
        ) from error
