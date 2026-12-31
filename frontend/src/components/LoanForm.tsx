"use client";
"use client";

import { useState, type FormEvent } from "react";
import type { LoanApplication } from "@/types/loan";

interface Props {
  onSubmit: (data: LoanApplication) => Promise<void>;
  loading: boolean;
}

export default function LoanForm({ onSubmit, loading }: Props) {
  const [form, setForm] = useState({
    Gender: "",
    Married: "",
    Dependents: "",
    Education: "Graduate",
    Self_Employed: "",
    ApplicantIncome: "5000",
    CoapplicantIncome: "2000",
    LoanAmount: "150",
    Loan_Amount_Term: "360",
    Credit_History: "1",
    Property_Area: "Urban",
  });

  function update(name: string, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const applicantIncome = Number(form.ApplicantIncome);
    const coapplicantIncome = Number(form.CoapplicantIncome);
    const loanAmount = form.LoanAmount ? Number(form.LoanAmount) : null;
    const loanTerm = form.Loan_Amount_Term ? Number(form.Loan_Amount_Term) : null;

    if (!Number.isFinite(applicantIncome) || applicantIncome <= 0) return;
    if (!Number.isFinite(coapplicantIncome) || coapplicantIncome < 0) return;
    if (loanAmount !== null && (!Number.isFinite(loanAmount) || loanAmount <= 0)) return;
    if (loanTerm !== null && (!Number.isFinite(loanTerm) || loanTerm <= 0 || loanTerm > 1200)) return;

    await onSubmit({
      Gender: form.Gender ? (form.Gender as LoanApplication["Gender"]) : null,
      Married: form.Married ? (form.Married as LoanApplication["Married"]) : null,
      Dependents: form.Dependents ? (form.Dependents as LoanApplication["Dependents"]) : null,
      Education: form.Education as LoanApplication["Education"],
      Self_Employed: form.Self_Employed
        ? (form.Self_Employed as LoanApplication["Self_Employed"])
        : null,
      ApplicantIncome: applicantIncome,
      CoapplicantIncome: coapplicantIncome,
      LoanAmount: loanAmount,
      Loan_Amount_Term: loanTerm,
      Credit_History:
        form.Credit_History === ""
          ? null
          : (Number(form.Credit_History) as 0 | 1),
      Property_Area: form.Property_Area as LoanApplication["Property_Area"],
    });
  }

  const selects: Array<[string, string[]]> = [
    ["Gender", ["Male", "Female"]],
    ["Married", ["Yes", "No"]],
    ["Dependents", ["0", "1", "2", "3+"]],
    ["Education", ["Graduate", "Not Graduate"]],
    ["Self_Employed", ["Yes", "No"]],
    ["Credit_History", ["1", "0"]],
    ["Property_Area", ["Urban", "Semiurban", "Rural"]],
  ];

  const numbers: Array<[string, string, number]> = [
    ["ApplicantIncome", "Applicant income", 0.01],
    ["CoapplicantIncome", "Co-applicant income", 0],
    ["LoanAmount", "Loan amount", 0.01],
    ["Loan_Amount_Term", "Loan term (months)", 1],
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {selects.map(([name, options]) => (
          <label key={name} className="text-sm font-semibold text-slate-700">
            {name.replaceAll("_", " ").replace("Self Employed", "Self-employed")}
            <select
              name={name}
              value={form[name as keyof typeof form]}
              onChange={(event) => update(name, event.target.value)}
              className="loan-field mt-2"
            >
              {name !== "Education" && name !== "Property_Area" && (
                <option value="">Not provided</option>
              )}
              {options.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
        ))}

        {numbers.map(([name, label, minimum]) => (
          <label key={name} className="text-sm font-semibold text-slate-700">
            {label}
            <input
              name={name}
              type="number"
              min={minimum}
              step={name === "Loan_Amount_Term" ? 1 : "any"}
              max={name === "Loan_Amount_Term" ? 1200 : 100000000}
              value={form[name as keyof typeof form]}
              onChange={(event) => update(name, event.target.value)}
              required={name === "ApplicantIncome" || name === "CoapplicantIncome"}
              className="loan-field mt-2"
            />
          </label>
        ))}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Screening application..." : "Run loan eligibility screening"}
      </button>
    </form>
  );
}
import { useState, type FormEvent } from "react";
import type { LoanApplication } from "@/types/loan";

interface Props {
  onSubmit: (data: LoanApplication) => Promise<void>;
  loading: boolean;
}

export default function LoanForm({ onSubmit, loading }: Props) {
  const [form, setForm] = useState({
    Gender: "","use client";

import { useState, type FormEvent } from "react";
import type { LoanApplication } from "@/types/loan";

interface Props {
  onSubmit: (data: LoanApplication) => Promise<void>;
  loading: boolean;
}

export default function LoanForm({ onSubmit, loading }: Props) {
  const [form, setForm] = useState({
    Gender: "",
    Married: "",
    Dependents: "",
    Education: "Graduate",
    Self_Employed: "",
    ApplicantIncome: "5000",
    CoapplicantIncome: "2000",
    LoanAmount: "150",
    Loan_Amount_Term: "360",
    Credit_History: "1",
    Property_Area: "Urban",
  });

  function update(name: string, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const applicantIncome = Number(form.ApplicantIncome);
    const coapplicantIncome = Number(form.CoapplicantIncome);
    const loanAmount = form.LoanAmount ? Number(form.LoanAmount) : null;
    const loanTerm = form.Loan_Amount_Term ? Number(form.Loan_Amount_Term) : null;

    if (!Number.isFinite(applicantIncome) || applicantIncome <= 0) return;
    if (!Number.isFinite(coapplicantIncome) || coapplicantIncome < 0) return;
    if (loanAmount !== null && (!Number.isFinite(loanAmount) || loanAmount <= 0)) return;
    if (loanTerm !== null && (!Number.isFinite(loanTerm) || loanTerm <= 0 || loanTerm > 1200)) return;

    await onSubmit({
      Gender: form.Gender ? (form.Gender as LoanApplication["Gender"]) : null,
      Married: form.Married ? (form.Married as LoanApplication["Married"]) : null,
      Dependents: form.Dependents ? (form.Dependents as LoanApplication["Dependents"]) : null,
      Education: form.Education as LoanApplication["Education"],
      Self_Employed: form.Self_Employed
        ? (form.Self_Employed as LoanApplication["Self_Employed"])
        : null,
      ApplicantIncome: applicantIncome,
      CoapplicantIncome: coapplicantIncome,
      LoanAmount: loanAmount,
      Loan_Amount_Term: loanTerm,
      Credit_History:
        form.Credit_History === ""
          ? null
          : (Number(form.Credit_History) as 0 | 1),
      Property_Area: form.Property_Area as LoanApplication["Property_Area"],
    });
  }

  const selects: Array<[string, string[]]> = [
    ["Gender", ["Male", "Female"]],
    ["Married", ["Yes", "No"]],
    ["Dependents", ["0", "1", "2", "3+"]],
    ["Education", ["Graduate", "Not Graduate"]],
    ["Self_Employed", ["Yes", "No"]],
    ["Credit_History", ["1", "0"]],
    ["Property_Area", ["Urban", "Semiurban", "Rural"]],
  ];

  const numbers: Array<[string, string, number]> = [
    ["ApplicantIncome", "Applicant income", 0.01],
    ["CoapplicantIncome", "Co-applicant income", 0],
    ["LoanAmount", "Loan amount", 0.01],
    ["Loan_Amount_Term", "Loan term (months)", 1],
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {selects.map(([name, options]) => (
          <label key={name} className="text-sm font-semibold text-slate-700">
            {name.replaceAll("_", " ").replace("Self Employed", "Self-employed")}
            <select
              name={name}
              value={form[name as keyof typeof form]}
              onChange={(event) => update(name, event.target.value)}
              className="loan-field mt-2"
            >
              {name !== "Education" && name !== "Property_Area" && (
                <option value="">Not provided</option>
              )}
              {options.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
        ))}

        {numbers.map(([name, label, minimum]) => (
          <label key={name} className="text-sm font-semibold text-slate-700">
            {label}
            <input
              name={name}
              type="number"
              min={minimum}
              step={name === "Loan_Amount_Term" ? 1 : "any"}
              max={name === "Loan_Amount_Term" ? 1200 : 100000000}
              value={form[name as keyof typeof form]}
              onChange={(event) => update(name, event.target.value)}
              required={name === "ApplicantIncome" || name === "CoapplicantIncome"}
              className="loan-field mt-2"
            />
          </label>
        ))}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Screening application..." : "Run loan eligibility screening"}
      </button>
    </form>
  );
}

    Married: "",
    Dependents: "",
    Education: "Graduate",
    Self_Employed: "",
    ApplicantIncome: "5000",
    CoapplicantIncome: "2000",
    LoanAmount: "150",
    Loan_Amount_Term: "360",
    Credit_History: "1",
    Property_Area: "Urban",
  });

  function update(name: string, value: string) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const applicantIncome = Number(form.ApplicantIncome);
    const coapplicantIncome = Number(form.CoapplicantIncome);
    const loanAmount = form.LoanAmount ? Number(form.LoanAmount) : null;
    const loanTerm = form.Loan_Amount_Term
      ? Number(form.Loan_Amount_Term)
      : null;

    if (applicantIncome <= 0 || coapplicantIncome < 0) return;
    if (loanAmount !== null && loanAmount <= 0) return;
    if (loanTerm !== null && (loanTerm <= 0 || loanTerm > 1200)) return;

    await onSubmit({
      Gender: form.Gender ? (form.Gender as LoanApplication["Gender"]) : null,
      Married: form.Married ? (form.Married as LoanApplication["Married"]) : null,
      Dependents: form.Dependents
        ? (form.Dependents as LoanApplication["Dependents"])
        : null,
      Education: form.Education as LoanApplication["Education"],
      Self_Employed: form.Self_Employed
        ? (form.Self_Employed as LoanApplication["Self_Employed"])
        : null,
      ApplicantIncome: applicantIncome,
      CoapplicantIncome: coapplicantIncome,
      LoanAmount: loanAmount,
      Loan_Amount_Term: loanTerm,
      Credit_History:
        form.Credit_History === ""
          ? null
          : (Number(form.Credit_History) as 0 | 1),
      Property_Area: form.Property_Area as LoanApplication["Property_Area"],
    });
  }

  const selects: Array<[string, string[]]> = [
    ["Gender", ["Male", "Female"]],
    ["Married", ["Yes", "No"]],
    ["Dependents", ["0", "1", "2", "3+"]],
    ["Education", ["Graduate", "Not Graduate"]],
    ["Self_Employed", ["Yes", "No"]],
    ["Credit_History", ["1", "0"]],
    ["Property_Area", ["Urban", "Semiurban", "Rural"]],
  ];

  const numbers: Array<[string, string, number]> = [
    ["ApplicantIncome", "Applicant income", 0.01],
    ["CoapplicantIncome", "Co-applicant income", 0],
    ["LoanAmount", "Loan amount", 0.01],
    ["Loan_Amount_Term", "Loan term (months)", 0.01],
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {selects.map(([name, options]) => (
          <label key={name} className="text-sm font-semibold text-slate-700">
            {name.replaceAll("_", " ").replace("Self Employed", "Self-employed")}
            <select
              name={name}
              value={form[name as keyof typeof form]}
              onChange={(event) => update(name, event.target.value)}
              className="loan-field mt-2"
            >
              {name !== "Education" && name !== "Property_Area" && (
                <option value="">Not provided</option>
              )}
              {options.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
        ))}

        {numbers.map(([name, label, minimum]) => (
          <label key={name} className="text-sm font-semibold text-slate-700">
            {label}
            <input
              name={name}
              type="number"
              min={minimum}
              max={name === "Loan_Amount_Term" ? 1200 : 100000000}
              value={form[name as keyof typeof form]}
              onChange={(event) => update(name, event.target.value)}
              required={name === "ApplicantIncome" || name === "CoapplicantIncome"}
              className="loan-field mt-2"
            />
          </label>
        ))}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Analysing..." : "Check historical prediction"}
      </button>
    </form>
  );
}
