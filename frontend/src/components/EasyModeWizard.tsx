"use client";

import { useCallback, useEffect, useState } from "react";
import type { LoanApplication } from "@/types/loan";

interface Props {
  onSubmit: (data: LoanApplication) => Promise<void>;
  loading: boolean;
}

type Lang = "en-US" | "bn-IN" | "hi-IN";

interface WizardFormState {
  Gender: "Male" | "Female";
  Married: "Yes" | "No";
  Dependents: "0" | "1" | "2" | "3+";
  Education: "Graduate" | "Not Graduate";
  Self_Employed: "Yes" | "No";
  Credit_History: 1 | 0;
  Property_Area: "Urban" | "Semiurban" | "Rural";
  ApplicantIncome: number;
  CoapplicantIncome: number;
  LoanAmount: number;
  Loan_Amount_Term: number;
}

type StepKey = keyof WizardFormState;

interface OptionItem {
  value: string | number;
  icon: string;
  labels: Record<Lang, string>;
}

interface StepConfig {
  key: StepKey;
  kind: "choice" | "number";
  questions: Record<Lang, string>;
  options?: OptionItem[];
  min?: number;
  max?: number;
  step?: number;
  unit?: Record<Lang, string>;
}

const LANG_OPTIONS: Array<{ code: Lang; label: string }> = [
  { code: "en-US", label: "English" },
  { code: "bn-IN", label: "বাংলা" },
  { code: "hi-IN", label: "हिन्दी" },
];

const UI_TEXT: Record<
  Lang,
  { back: string; next: string; submit: string; submitting: string; listen: string }
> = {
  "en-US": {
    back: "Back",
    next: "Next",
    submit: "Check Result",
    submitting: "Checking...",
    listen: "Listen",
  },
  "bn-IN": {
    back: "পিছনে",
    next: "পরবর্তী",
    submit: "ফলাফল দেখুন",
    submitting: "যাচাই হচ্ছে...",
    listen: "শুনুন",
  },
  "hi-IN": {
    back: "पीछे",
    next: "आगे",
    submit: "परिणाम देखें",
    submitting: "जाँच हो रही है...",
    listen: "सुनें",
  },
};

const STEPS: StepConfig[] = [
  {
    key: "Gender",
    kind: "choice",
    questions: {
      "en-US": "What is your gender?",
      "bn-IN": "আপনার লিঙ্গ কী?",
      "hi-IN": "आपका लिंग क्या है?",
    },
    options: [
      { value: "Male", icon: "👨", labels: { "en-US": "Male", "bn-IN": "পুরুষ", "hi-IN": "पुरुष" } },
      { value: "Female", icon: "👩", labels: { "en-US": "Female", "bn-IN": "মহিলা", "hi-IN": "महिला" } },
    ],
  },
  {
    key: "Married",
    kind: "choice",
    questions: {
      "en-US": "Are you married?",
      "bn-IN": "আপনি কি বিবাহিত?",
      "hi-IN": "क्या आप विवाहित हैं?",
    },
    options: [
      { value: "Yes", icon: "💍", labels: { "en-US": "Yes", "bn-IN": "হ্যাঁ", "hi-IN": "हाँ" } },
      { value: "No", icon: "🧑", labels: { "en-US": "No", "bn-IN": "না", "hi-IN": "नहीं" } },
    ],
  },
  {
    key: "Dependents",
    kind: "choice",
    questions: {
      "en-US": "How many family members depend on you?",
      "bn-IN": "আপনার উপর কতজন নির্ভরশীল?",
      "hi-IN": "आप पर कितने लोग निर्भर हैं?",
    },
    options: [
      { value: "0", icon: "0️⃣", labels: { "en-US": "0", "bn-IN": "০", "hi-IN": "0" } },
      { value: "1", icon: "1️⃣", labels: { "en-US": "1", "bn-IN": "১", "hi-IN": "1" } },
      { value: "2", icon: "2️⃣", labels: { "en-US": "2", "bn-IN": "২", "hi-IN": "2" } },
      { value: "3+", icon: "👨‍👩‍👧‍👦", labels: { "en-US": "3 or more", "bn-IN": "৩ বা তার বেশি", "hi-IN": "3 या अधिक" } },
    ],
  },
  {
    key: "Education",
    kind: "choice",
    questions: {
      "en-US": "Have you completed college graduation?",
      "bn-IN": "আপনি কি স্নাতক সম্পন্ন করেছেন?",
      "hi-IN": "क्या आपने स्नातक की पढ़ाई पूरी की है?",
    },
    options: [
      { value: "Graduate", icon: "🎓", labels: { "en-US": "Graduate", "bn-IN": "স্নাতক", "hi-IN": "स्नातक" } },
      { value: "Not Graduate", icon: "📘", labels: { "en-US": "Not Graduate", "bn-IN": "স্নাতক নন", "hi-IN": "स्नातक नहीं" } },
    ],
  },
  {
    key: "Self_Employed",
    kind: "choice",
    questions: {
      "en-US": "Do you run your own business or work for yourself?",
      "bn-IN": "আপনি কি নিজের ব্যবসা বা স্ব-নিযুক্ত কাজ করেন?",
      "hi-IN": "क्या आप अपना खुद का व्यवसाय या स्वरोजगार करते हैं?",
    },
    options: [
      { value: "Yes", icon: "🏪", labels: { "en-US": "Yes", "bn-IN": "হ্যাঁ", "hi-IN": "हाँ" } },
      { value: "No", icon: "💼", labels: { "en-US": "No", "bn-IN": "না", "hi-IN": "नहीं" } },
    ],
  },
  {
    key: "Credit_History",
    kind: "choice",
    questions: {
      "en-US": "Have you repaid past loans on time?",
      "bn-IN": "আপনি কি আগের ঋণ সময়মতো পরিশোধ করেছেন?",
      "hi-IN": "क्या आपने पिछले ऋण समय पर चुकाए हैं?",
    },
    options: [
      { value: 1, icon: "✅", labels: { "en-US": "Yes, good record", "bn-IN": "হ্যাঁ, ভালো রেকর্ড", "hi-IN": "हाँ, अच्छा रिकॉर्ड" } },
      { value: 0, icon: "❌", labels: { "en-US": "No / Missed", "bn-IN": "না / বকেয়া ছিল", "hi-IN": "नहीं / बकाया था" } },
    ],
  },
  {
    key: "Property_Area",
    kind: "choice",
    questions: {
      "en-US": "Where is your home or property located?",
      "bn-IN": "আপনার বাড়ি বা সম্পত্তি কোথায় অবস্থিত?",
      "hi-IN": "आपका घर या संपत्ति कहाँ स्थित है?",
    },
    options: [
      { value: "Urban", icon: "🏙️", labels: { "en-US": "City (Urban)", "bn-IN": "শহর", "hi-IN": "शहर" } },
      { value: "Semiurban", icon: "🏘️", labels: { "en-US": "Town (Semiurban)", "bn-IN": "মফস্বল", "hi-IN": "कस्बा" } },
      { value: "Rural", icon: "🌾", labels: { "en-US": "Village (Rural)", "bn-IN": "গ্রাম", "hi-IN": "गाँव" } },
    ],
  },
  {
    key: "ApplicantIncome",
    kind: "number",
    min: 500,
    max: 100000,
    step: 500,
    unit: { "en-US": "per month", "bn-IN": "প্রতি মাসে", "hi-IN": "प्रति माह" },
    questions: {
      "en-US": "What is your monthly income?",
      "bn-IN": "আপনার মাসিক আয় কত?",
      "hi-IN": "आपकी मासिक आय कितनी है?",
    },
  },
  {
    key: "CoapplicantIncome",
    kind: "number",
    min: 0,
    max: 50000,
    step: 500,
    unit: { "en-US": "per month", "bn-IN": "প্রতি মাসে", "hi-IN": "प्रति माह" },
    questions: {
      "en-US": "What is your co-applicant or family monthly income?",
      "bn-IN": "সহ-আবেদনকারীর মাসিক আয় কত?",
      "hi-IN": "सह-आवेदक की मासिक आय कितनी है?",
    },
  },
  {
    key: "LoanAmount",
    kind: "number",
    min: 10,
    max: 1000,
    step: 10,
    unit: { "en-US": "thousands", "bn-IN": "হাজার", "hi-IN": "हज़ार" },
    questions: {
      "en-US": "How much loan amount do you need (in thousands)?",
      "bn-IN": "আপনার কত হাজার টাকা ঋণ প্রয়োজন?",
      "hi-IN": "आपको कितने हज़ार ऋण की आवश्यकता है?",
    },
  },
  {
    key: "Loan_Amount_Term",
    kind: "number",
    min: 12,
    max: 480,
    step: 12,
    unit: { "en-US": "months", "bn-IN": "মাস", "hi-IN": "महीने" },
    questions: {
      "en-US": "For how many months do you want the loan?",
      "bn-IN": "কত মাসের জন্য ঋণ নিতে চান?",
      "hi-IN": "आप कितने महीनों के लिए ऋण चाहते हैं?",
    },
  },
];

export default function EasyModeWizard({ onSubmit, loading }: Props) {
  const [lang, setLang] = useState<Lang>("en-US");
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<WizardFormState>({
    Gender: "Male",
    Married: "Yes",
    Dependents: "0",
    Education: "Graduate",
    Self_Employed: "No",
    Credit_History: 1,
    Property_Area: "Urban",
    ApplicantIncome: 5000,
    CoapplicantIncome: 2000,
    LoanAmount: 150,
    Loan_Amount_Term: 360,
  });

  const currentStep = STEPS[stepIndex];
  const ui = UI_TEXT[lang];

  const speak = useCallback((text: string, language: Lang) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    window.speechSynthesis.speak(utterance);
  }, []);

  useEffect(() => {
    speak(currentStep.questions[lang], lang);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentStep, lang, speak]);

  function handleNumericChange(key: StepKey, deltaOrValue: number, isDelta: boolean) {
    const min = currentStep.min ?? 0;
    const max = currentStep.max ?? 100000;
    setForm((prev) => {
      const currentVal = Number(prev[key]);
      const nextVal = isDelta ? currentVal + deltaOrValue : deltaOrValue;
      const clamped = Math.max(min, Math.min(max, nextVal));
      return { ...prev, [key]: clamped };
    });
  }

  async function handleFinish() {
    const payload: LoanApplication = {
      Gender: form.Gender,
      Married: form.Married,
      Dependents: form.Dependents,
      Education: form.Education,
      Self_Employed: form.Self_Employed,
      ApplicantIncome: form.ApplicantIncome,
      CoapplicantIncome: form.CoapplicantIncome,
      LoanAmount: form.LoanAmount,
      Loan_Amount_Term: form.Loan_Amount_Term,
      Credit_History: form.Credit_History,
      Property_Area: form.Property_Area,
    };
    await onSubmit(payload);
  }

  const progressPercent = Math.round(((stepIndex + 1) / STEPS.length) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {LANG_OPTIONS.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                lang === item.code
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span className="text-sm font-bold text-slate-600">
          {stepIndex + 1} / {STEPS.length}
        </span>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="flex items-start justify-between gap-4 rounded-2xl bg-slate-50 p-5">
        <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">
          {currentStep.questions[lang]}
        </h3>
        <button
          type="button"
          onClick={() => speak(currentStep.questions[lang], lang)}
          aria-label={ui.listen}
          className="shrink-0 rounded-2xl bg-blue-100 px-4 py-3 text-2xl transition hover:bg-blue-200"
        >
          🔊
        </button>
      </div>

      {currentStep.kind === "choice" && currentStep.options && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {currentStep.options.map((opt) => {
            const isSelected = form[currentStep.key] === opt.value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    [currentStep.key]: opt.value,
                  }))
                }
                className={`flex items-center gap-4 rounded-2xl border-2 p-5 text-left transition ${
                  isSelected
                    ? "border-blue-600 bg-blue-50 shadow-md"
                    : "border-slate-200 bg-white hover:border-blue-300"
                }`}
              >
                <span className="text-4xl">{opt.icon}</span>
                <span className="text-lg font-bold text-slate-800">
                  {opt.labels[lang]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {currentStep.kind === "number" && (
        <div className="space-y-5 rounded-2xl border-2 border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() =>
                handleNumericChange(
                  currentStep.key,
                  -(currentStep.step ?? 1),
                  true
                )
              }
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-3xl font-bold text-slate-800 transition hover:bg-slate-200"
            >
              −
            </button>

            <div className="text-center">
              <div className="text-4xl font-extrabold text-blue-600">
                {form[currentStep.key]}
              </div>
              {currentStep.unit && (
                <div className="mt-1 text-sm font-semibold text-slate-500">
                  {currentStep.unit[lang]}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                handleNumericChange(
                  currentStep.key,
                  currentStep.step ?? 1,
                  true
                )
              }
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-3xl font-bold text-slate-800 transition hover:bg-slate-200"
            >
              +
            </button>
          </div>

          <input
            type="range"
            min={currentStep.min ?? 0}
            max={currentStep.max ?? 100000}
            step={currentStep.step ?? 1}
            value={Number(form[currentStep.key])}
            onChange={(e) =>
              handleNumericChange(currentStep.key, Number(e.target.value), false)
            }
            className="h-3 w-full cursor-pointer accent-blue-600"
          />
        </div>
      )}

      <div className="flex items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          disabled={stepIndex === 0}
          className="rounded-xl border-2 border-slate-200 px-6 py-3.5 text-base font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {ui.back}
        </button>

        {stepIndex < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))}
            className="rounded-xl bg-blue-600 px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700"
          >
            {ui.next}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinish}
            disabled={loading}
            className="rounded-xl bg-emerald-600 px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? ui.submitting : ui.submit}
          </button>
        )}
      </div>
    </div>
  );
}
