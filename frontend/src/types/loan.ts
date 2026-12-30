export interface LoanApplication {
  Gender?: "Male" | "Female" | null;
  Married?: "Yes" | "No" | null;
  Dependents?: "0" | "1" | "2" | "3+" | null;
  Education: "Graduate" | "Not Graduate";
  Self_Employed?: "Yes" | "No" | null;
  ApplicantIncome: number;
  CoapplicantIncome: number;
  LoanAmount?: number | null;
  Loan_Amount_Term?: number | null;
  Credit_History?: 0 | 1 | null;
  Property_Area: "Urban" | "Semiurban" | "Rural";
}

export interface PredictionResult {
  application_id: number;
  prediction: string;
  approval_probability: number;
  threshold: number;
  message: string;
  disclaimer: string;
}

export interface ApplicationHistory {
  id: number;
  prediction: string;
  approval_probability: number;
  threshold: number;
  created_at: string;
}
