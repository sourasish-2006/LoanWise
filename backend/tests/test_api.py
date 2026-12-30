import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def isolated_db(tmp_path, monkeypatch):
    db_file = tmp_path / "test_loanwise.db"
    monkeypatch.setenv("DATABASE_PATH", str(db_file))
    return db_file


def test_home(isolated_db):
    with TestClient(app) as client:
        response = client.get("/")
        assert response.status_code == 200
        assert response.json()["application"] == "LoanWise"


def test_health(isolated_db):
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["model_loaded"] is True


def test_predict_and_history_flow(isolated_db):
    with TestClient(app) as client:
        payload = {
            "Gender": "Male",
            "Married": "Yes",
            "Dependents": "1",
            "Education": "Graduate",
            "Self_Employed": "No",
            "ApplicantIncome": 5000,
            "CoapplicantIncome": 2000,
            "LoanAmount": 150,
            "Loan_Amount_Term": 360,
            "Credit_History": 1,
            "Property_Area": "Urban",
        }
        response = client.post("/api/v1/predict", json=payload)
        assert response.status_code == 200
        result = response.json()
        assert result["application_id"] == 1
        assert result["prediction"] in {"Approved", "Rejected"}
        assert 0.0 <= result["approval_probability"] <= 1.0
        assert 0.0 < result["threshold"] < 1.0
        assert "message" in result and result["message"]
        assert "disclaimer" in result and result["disclaimer"]

        history_response = client.get("/api/v1/history")
        assert history_response.status_code == 200
        history = history_response.json()
        assert history["total"] == 1
        record = history["applications"][0]
        assert set(record.keys()) == {
            "id",
            "prediction",
            "approval_probability",
            "threshold",
            "created_at",
        }


def test_predict_missing_optional_fields_imputed(isolated_db):
    with TestClient(app) as client:
        payload = {
            "Gender": None,
            "Married": None,
            "Dependents": None,
            "Education": "Graduate",
            "Self_Employed": None,
            "ApplicantIncome": 5000,
            "CoapplicantIncome": 0,
            "LoanAmount": None,
            "Loan_Amount_Term": None,
            "Credit_History": None,
            "Property_Area": "Rural",
        }
        response = client.post("/api/v1/predict", json=payload)
        assert response.status_code == 200
        result = response.json()
        assert 0.0 <= result["approval_probability"] <= 1.0


def test_invalid_income(isolated_db):
    with TestClient(app) as client:
        payload = {
            "Gender": "Male",
            "Married": "Yes",
            "Dependents": "1",
            "Education": "Graduate",
            "Self_Employed": "No",
            "ApplicantIncome": -5000,
            "CoapplicantIncome": 2000,
            "LoanAmount": 150,
            "Loan_Amount_Term": 360,
            "Credit_History": 1,
            "Property_Area": "Urban",
        }
        response = client.post("/api/v1/predict", json=payload)
        assert response.status_code == 422
