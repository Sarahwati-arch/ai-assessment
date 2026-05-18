"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { GraduationCap, Send, CheckCircle2, Loader2, User, ChevronDown, ArrowLeft } from "lucide-react";
import type { Question } from "@/lib/types";
import { DEFAULT_ASSESSMENT_FIELDS, ASSESSMENT_SECTIONS } from "@/lib/question-defaults";

export default function AssessmentPage() {
  const [fields, setFields] = useState<Question[]>(DEFAULT_ASSESSMENT_FIELDS);
  const [formData, setFormData] = useState<Record<string, string>>({ Name: "", Email: "", Department: "" });
  const [checkboxData, setCheckboxData] = useState<Record<string, string[]>>({});
  const [otherData, setOtherData] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadQuestions() {
      try {
        const res = await fetch("/api/questions?type=assessment");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setFields(data);
          }
        }
      } catch (err) {
        console.error("Failed to load questions:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadQuestions();
  }, []);

  // Load cached state on mount
  useEffect(() => {
    try {
      const savedForm = localStorage.getItem("assessment-form-data");
      const savedCheckbox = localStorage.getItem("assessment-checkbox-data");
      const savedOther = localStorage.getItem("assessment-other-data");
      if (savedForm) setFormData(JSON.parse(savedForm));
      if (savedCheckbox) setCheckboxData(JSON.parse(savedCheckbox));
      if (savedOther) setOtherData(JSON.parse(savedOther));
    } catch {}
  }, []);

  // Save to localStorage on state change
  useEffect(() => {
    localStorage.setItem("assessment-form-data", JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    localStorage.setItem("assessment-checkbox-data", JSON.stringify(checkboxData));
  }, [checkboxData]);

  useEffect(() => {
    localStorage.setItem("assessment-other-data", JSON.stringify(otherData));
  }, [otherData]);

  const handleTextChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleCheckboxToggle = (key: string, option: string) => {
    setCheckboxData((prev) => {
      const current = prev[key] || [];
      const updated = current.includes(option)
        ? current.filter((v) => v !== option)
        : [...current, option];
      return { ...prev, [key]: updated };
    });
  };

  const handleOtherChange = (key: string, value: string) => {
    setOtherData((prev) => ({ ...prev, [key]: value }));
  };

  const validateForm = (): boolean => {
    if (!formData.Name.trim()) {
      setError("Please enter your name.");
      return false;
    }
    if (!formData.Email?.trim()) {
      setError("Please enter your email.");
      return false;
    }
    if (!formData.Department?.trim()) {
      setError("Please enter your department.");
      return false;
    }
    for (const field of fields) {
      if (field.type === "checkbox") {
        const selected = checkboxData[field.key] || [];
        if (selected.length === 0) {
          setError(`Please select at least one option for: ${field.label}`);
          return false;
        }
        if (selected.includes("Other") && !otherData[field.key]?.trim()) {
          setError(`Please specify your "Other" answer for: ${field.label}`);
          return false;
        }
      } else if (field.type === "scale") {
        if (!formData[field.key]) {
          setError(`Please select a rating for: ${field.label}`);
          return false;
        }
      } else if (field.type === "radio") {
        if (!formData[field.key]) {
          setError(`Please select an option for: ${field.label}`);
          return false;
        }
        if (formData[field.key] === "Other" && !otherData[field.key]?.trim()) {
          setError(`Please specify your "Other" answer for: ${field.label}`);
          return false;
        }
      } else {
        if (!formData[field.key]?.trim()) {
          setError(`Please answer: ${field.label}`);
          return false;
        }
      }
    }
    return true;
  };

  const buildSubmitData = (): Record<string, string> => {
    const data: Record<string, string> = {
      Timestamp: new Date().toLocaleString(),
      Name: formData.Name,
      Email: formData.Email || "",
      Department: formData.Department || "",
    };

    for (const field of fields) {
      const headerKey = field.key; // Use key as header (must match classifier)
      if (field.type === "checkbox") {
        const selected = checkboxData[field.key] || [];
        const values = selected.map((v) =>
          v === "Other" && otherData[field.key] ? `Other: ${otherData[field.key]}` : v
        );
        data[headerKey] = values.join(", ");
      } else if (field.type === "radio") {
        const val = formData[field.key];
        data[headerKey] = val === "Other" && otherData[field.key]
          ? `Other: ${otherData[field.key]}`
          : val || "";
      } else {
        data[headerKey] = formData[field.key] || "";
      }
    }

    return data;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const submitData = buildSubmitData();
      const res = await fetch("/api/submit-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      if (res.ok) {
        localStorage.removeItem("assessment-form-data");
        localStorage.removeItem("assessment-checkbox-data");
        localStorage.removeItem("assessment-other-data");
        setIsSuccess(true);
      } else {
        const data = await res.json();
        setError(data.error || "Submission failed. Please try again.");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <Loader2 className="h-8 w-8 animate-spin text-maroon-600" />
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md text-center">
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600 animate-[bounceIn_0.5s_ease-out]">
              <CheckCircle2 className="h-10 w-10" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Assessment Completed!</h1>
          <p className="mt-2 text-slate-600">
            Great job! Your assessment has been submitted. We will use this to personalize your workshop experience.
          </p>
          <button
            onClick={() => {
              localStorage.removeItem("assessment-form-data");
              localStorage.removeItem("assessment-checkbox-data");
              localStorage.removeItem("assessment-other-data");
              setIsSuccess(false);
              setFormData({ Name: "", Email: "", Department: "" });
              setCheckboxData({});
              setOtherData({});
            }}
            className="mt-8 text-sm font-semibold text-maroon-600 hover:text-maroon-700"
          >
            Submit another response
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="mx-auto max-w-xl">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50">
          <div className="bg-maroon-600 p-8 text-white">
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-maroon-100 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-white">Gen AI Technical Assessment</h1>
            <p className="mt-2 text-sm text-maroon-100">
              Creative Team · Pre-Workshop · Results used for group placement only
              <br />
              <br />
              No preparation needed. Just answer based on what you actually know and have done. Results are for grouping
              only — there is no pass or fail.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8">
            {error && (
              <div className="mb-6 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* Name & Email Fields */}
              <div className="flex flex-col gap-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20"
                      placeholder="Your full name"
                      value={formData.Name}
                      onChange={(e) => handleTextChange("Name", e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20"
                      placeholder="Your email"
                      value={formData.Email || ""}
                      onChange={(e) => handleTextChange("Email", e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Department</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20"
                      placeholder="Your department"
                      value={formData.Department || ""}
                      onChange={(e) => handleTextChange("Department", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Sectioned Dynamic Fields */}
              {(() => {
                const fieldMap = new Map(fields.map((f) => [f.key, f]));
                const sectionedKeys = new Set(ASSESSMENT_SECTIONS.flatMap((s) => s.keys));
                const unsectionedFields = fields.filter((f) => !sectionedKeys.has(f.key));
                return (
                  <>
                    {ASSESSMENT_SECTIONS.map((section, sIdx) => {
                      const sectionFields = section.keys
                        .map((k) => fieldMap.get(k))
                        .filter((f): f is Question => f !== undefined);
                      if (sectionFields.length === 0) return null;
                      return (
                        <div key={section.title}>
                          <div className={`${sIdx > 0 ? "border-t border-slate-200 pt-6 mt-2" : ""}`}>
                            <p className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-4">
                              {section.title}
                            </p>
                          </div>
                          <div className="flex flex-col gap-6">
                            {sectionFields.map((field) => (
                              <div key={field.key}>
                                <label className="mb-3 block text-sm font-semibold text-slate-700">
                                  {field.label}
                                </label>

                                {/* TEXT */}
                                {field.type === "text" && (
                                  <input
                                    type="text"
                                    required
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 px-4 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20"
                                    placeholder={field.placeholder}
                                    value={formData[field.key] || ""}
                                    onChange={(e) => handleTextChange(field.key, e.target.value)}
                                  />
                                )}

                                {/* SELECT / DROPDOWN */}
                                {field.type === "select" && (
                                  <div className="relative">
                                    <select
                                      required
                                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 px-4 pr-10 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20 appearance-none"
                                      value={formData[field.key] || ""}
                                      onChange={(e) => handleTextChange(field.key, e.target.value)}
                                    >
                                      <option value="" disabled>Select an option</option>
                                      {field.options?.map((opt) => (
                                        <option key={opt} value={opt}>{opt}</option>
                                      ))}
                                    </select>
                                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                  </div>
                                )}

                                {/* RADIO */}
                                {field.type === "radio" && (
                                  <div className="space-y-2">
                                    {field.options?.map((opt) => {
                                      const isSelected = formData[field.key] === opt;
                                      return (
                                        <button
                                          key={opt}
                                          type="button"
                                          onClick={() => handleTextChange(field.key, opt)}
                                          className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${isSelected
                                            ? "border-maroon-500 bg-maroon-50 text-maroon-700"
                                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                                            }`}
                                        >
                                          <div
                                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${isSelected ? "border-maroon-600 bg-maroon-600" : "border-slate-300"
                                              }`}
                                          >
                                            {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
                                          </div>
                                          {opt}
                                        </button>
                                      );
                                    })}
                                    {field.hasOther && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => handleTextChange(field.key, "Other")}
                                          className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${formData[field.key] === "Other"
                                            ? "border-maroon-500 bg-maroon-50 text-maroon-700"
                                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                                            }`}
                                        >
                                          <div
                                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${formData[field.key] === "Other"
                                              ? "border-maroon-600 bg-maroon-600"
                                              : "border-slate-300"
                                              }`}
                                          >
                                            {formData[field.key] === "Other" && (
                                              <div className="h-2 w-2 rounded-full bg-white" />
                                            )}
                                          </div>
                                          Other
                                        </button>
                                        {formData[field.key] === "Other" && (
                                          <input
                                            type="text"
                                            placeholder="Please specify..."
                                            className="ml-8 w-[calc(100%-2rem)] rounded-2xl border border-slate-200 bg-slate-50 py-3 px-4 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20"
                                            value={otherData[field.key] || ""}
                                            onChange={(e) => handleOtherChange(field.key, e.target.value)}
                                          />
                                        )}
                                      </>
                                    )}
                                  </div>
                                )}

                                {/* CHECKBOX */}
                                {field.type === "checkbox" && (
                                  <div className="space-y-2">
                                    {field.options?.map((opt) => {
                                      const isChecked = (checkboxData[field.key] || []).includes(opt);
                                      return (
                                        <button
                                          key={opt}
                                          type="button"
                                          onClick={() => handleCheckboxToggle(field.key, opt)}
                                          className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${isChecked
                                            ? "border-maroon-500 bg-maroon-50 text-maroon-700"
                                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                                            }`}
                                        >
                                          <div
                                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${isChecked ? "border-maroon-600 bg-maroon-600" : "border-slate-300"
                                              }`}
                                          >
                                            {isChecked && (
                                              <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                              </svg>
                                            )}
                                          </div>
                                          {opt}
                                        </button>
                                      );
                                    })}
                                    {field.hasOther && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => handleCheckboxToggle(field.key, "Other")}
                                          className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${(checkboxData[field.key] || []).includes("Other")
                                            ? "border-maroon-500 bg-maroon-50 text-maroon-700"
                                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                                            }`}
                                        >
                                          <div
                                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${(checkboxData[field.key] || []).includes("Other")
                                              ? "border-maroon-600 bg-maroon-600"
                                              : "border-slate-300"
                                              }`}
                                          >
                                            {(checkboxData[field.key] || []).includes("Other") && (
                                              <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                              </svg>
                                            )}
                                          </div>
                                          Other
                                        </button>
                                        {(checkboxData[field.key] || []).includes("Other") && (
                                          <input
                                            type="text"
                                            placeholder="Please specify..."
                                            className="ml-8 w-[calc(100%-2rem)] rounded-2xl border border-slate-200 bg-slate-50 py-3 px-4 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20"
                                            value={otherData[field.key] || ""}
                                            onChange={(e) => handleOtherChange(field.key, e.target.value)}
                                          />
                                        )}
                                      </>
                                    )}
                                  </div>
                                )}

                                {/* SCALE */}
                                {field.type === "scale" && (
                                  <div>
                                    <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                                      <span>{field.minLabel}</span>
                                      <span>{field.maxLabel}</span>
                                    </div>
                                    <div className="flex justify-center gap-3">
                                      {Array.from(
                                        { length: (field.max || 5) - (field.min || 1) + 1 },
                                        (_, i) => {
                                          const value = (field.min || 1) + i;
                                          const isSelected = formData[field.key] === String(value);
                                          return (
                                            <button
                                              key={value}
                                              type="button"
                                              onClick={() => handleTextChange(field.key, String(value))}
                                              className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 text-sm font-bold transition ${isSelected
                                                ? "border-maroon-600 bg-maroon-600 text-white"
                                                : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
                                                }`}
                                            >
                                              {value}
                                            </button>
                                          );
                                        }
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    {unsectionedFields.map((field) => (
                      <div key={field.key}>
                        <label className="mb-3 block text-sm font-semibold text-slate-700">
                          {field.label}
                        </label>

                        {/* TEXT */}
                        {field.type === "text" && (
                          <input
                            type="text"
                            required
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 px-4 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20"
                            placeholder={field.placeholder}
                            value={formData[field.key] || ""}
                            onChange={(e) => handleTextChange(field.key, e.target.value)}
                          />
                        )}

                        {/* SELECT / DROPDOWN */}
                        {field.type === "select" && (
                          <div className="relative">
                            <select
                              required
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 px-4 pr-10 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20 appearance-none"
                              value={formData[field.key] || ""}
                              onChange={(e) => handleTextChange(field.key, e.target.value)}
                            >
                              <option value="" disabled>Select an option</option>
                              {field.options?.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          </div>
                        )}

                        {/* RADIO */}
                        {field.type === "radio" && (
                          <div className="space-y-2">
                            {field.options?.map((opt) => {
                              const isSelected = formData[field.key] === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => handleTextChange(field.key, opt)}
                                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${isSelected
                                    ? "border-maroon-500 bg-maroon-50 text-maroon-700"
                                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                                    }`}
                                >
                                  <div
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${isSelected ? "border-maroon-600 bg-maroon-600" : "border-slate-300"
                                      }`}
                                  >
                                    {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
                                  </div>
                                  {opt}
                                </button>
                              );
                            })}
                            {field.hasOther && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleTextChange(field.key, "Other")}
                                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${formData[field.key] === "Other"
                                    ? "border-maroon-500 bg-maroon-50 text-maroon-700"
                                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                                    }`}
                                >
                                  <div
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${formData[field.key] === "Other"
                                      ? "border-maroon-600 bg-maroon-600"
                                      : "border-slate-300"
                                      }`}
                                  >
                                    {formData[field.key] === "Other" && (
                                      <div className="h-2 w-2 rounded-full bg-white" />
                                    )}
                                  </div>
                                  Other
                                </button>
                                {formData[field.key] === "Other" && (
                                  <input
                                    type="text"
                                    placeholder="Please specify..."
                                    className="ml-8 w-[calc(100%-2rem)] rounded-2xl border border-slate-200 bg-slate-50 py-3 px-4 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20"
                                    value={otherData[field.key] || ""}
                                    onChange={(e) => handleOtherChange(field.key, e.target.value)}
                                  />
                                )}
                              </>
                            )}
                          </div>
                        )}

                        {/* CHECKBOX */}
                        {field.type === "checkbox" && (
                          <div className="space-y-2">
                            {field.options?.map((opt) => {
                              const isChecked = (checkboxData[field.key] || []).includes(opt);
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => handleCheckboxToggle(field.key, opt)}
                                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${isChecked
                                    ? "border-maroon-500 bg-maroon-50 text-maroon-700"
                                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                                    }`}
                                >
                                  <div
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${isChecked ? "border-maroon-600 bg-maroon-600" : "border-slate-300"
                                      }`}
                                  >
                                    {isChecked && (
                                      <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                      </svg>
                                    )}
                                  </div>
                                  {opt}
                                </button>
                              );
                            })}
                            {field.hasOther && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleCheckboxToggle(field.key, "Other")}
                                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${(checkboxData[field.key] || []).includes("Other")
                                    ? "border-maroon-500 bg-maroon-50 text-maroon-700"
                                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                                    }`}
                                >
                                  <div
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${(checkboxData[field.key] || []).includes("Other")
                                      ? "border-maroon-600 bg-maroon-600"
                                      : "border-slate-300"
                                      }`}
                                  >
                                    {(checkboxData[field.key] || []).includes("Other") && (
                                      <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                      </svg>
                                    )}
                                  </div>
                                  Other
                                </button>
                                {(checkboxData[field.key] || []).includes("Other") && (
                                  <input
                                    type="text"
                                    placeholder="Please specify..."
                                    className="ml-8 w-[calc(100%-2rem)] rounded-2xl border border-slate-200 bg-slate-50 py-3 px-4 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/20"
                                    value={otherData[field.key] || ""}
                                    onChange={(e) => handleOtherChange(field.key, e.target.value)}
                                  />
                                )}
                              </>
                            )}
                          </div>
                        )}

                        {/* SCALE */}
                        {field.type === "scale" && (
                          <div>
                            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                              <span>{field.minLabel}</span>
                              <span>{field.maxLabel}</span>
                            </div>
                            <div className="flex justify-center gap-3">
                              {Array.from(
                                { length: (field.max || 5) - (field.min || 1) + 1 },
                                (_, i) => {
                                  const value = (field.min || 1) + i;
                                  const isSelected = formData[field.key] === String(value);
                                  return (
                                    <button
                                      key={value}
                                      type="button"
                                      onClick={() => handleTextChange(field.key, String(value))}
                                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 text-sm font-bold transition ${isSelected
                                        ? "border-maroon-600 bg-maroon-600 text-white"
                                        : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
                                        }`}
                                    >
                                      {value}
                                    </button>
                                  );
                                }
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </>
                );
              })()}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-maroon-600 py-4 text-base font-bold text-white shadow-lg shadow-maroon-200 transition hover:bg-maroon-700 active:scale-[0.98] disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    Submit Assessment
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
        <p className="mt-8 text-center text-xs text-slate-400">
          Leverate — AI Readiness Program
        </p>
      </div>
    </div>
  );
}
