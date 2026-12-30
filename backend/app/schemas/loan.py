from pydantic import BaseModel, Field
from typing import Literal, Optional
class LoanApplication(BaseModel):
    Gender: Optional[Literal["Male","Female"]]=None
    Married: Optional[Literal["Yes","No"]]=None
    Dependents: Optional[Literal["0","1","2","3+"]]=None
    Education: Literal["Graduate","Not Graduate"]
    Self_Employed: Optional[Literal["Yes","No"]]=None
    ApplicantIncome:float=Field(gt=0,le=100000000)
    CoapplicantIncome: float=Field(ge=0, le=100000000)
    LoanAmount: Optional[float] = Field(
        default=None,
        gt=0,
        le=100000000
    )

    Loan_Amount_Term: Optional[float] = Field(
        default=None,
        gt=0,
        le=1200
    )

    Credit_History: Optional[
        Literal[0, 1]
    ] = None

    Property_Area: Literal[
        "Urban",
        "Semiurban",
        "Rural"
    ]


class PredictionResponse(BaseModel):

    application_id: int

    prediction: str

    approval_probability: float

    threshold: float

    message: str

    disclaimer: str