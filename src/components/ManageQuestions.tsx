"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { 
  Save, 
  Plus, 
  Trash2, 
  GripVertical, 
  ClipboardCheck, 
  GraduationCap,
  Loader2,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import type { Question, QuestionType } from "@/lib/types";

export default function ManageQuestions() {
  const [activeTab, setActiveTab] = useState<"survey" | "assessment">("survey");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const draggedIndexRef = useRef<number | null>(null);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/questions?type=${activeTab}`);
      if (res.ok) {
        const data = await res.json();
        setQuestions(data);
      } else {
        setError("Failed to fetch questions");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    Promise.resolve().then(fetchQuestions);
  }, [fetchQuestions]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch(`/api/questions?type=${activeTab}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(questions),
      });
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to save questions");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setSaving(false);
    }
  };

  const addQuestion = () => {
    const newQuestion: Question = {
      key: `Question_${Date.now()}`,
      label: "New Question",
      type: "text",
    };
    setQuestions([...questions, newQuestion]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, updates: Partial<Question>) => {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], ...updates };
    setQuestions(newQuestions);
  };

  const reorderQuestions = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    if (fromIndex >= questions.length || toIndex >= questions.length) return;

    setQuestions((currentQuestions) => {
      const newQuestions = [...currentQuestions];
      const [movedQuestion] = newQuestions.splice(fromIndex, 1);
      newQuestions.splice(toIndex, 0, movedQuestion);
      return newQuestions;
    });
    draggedIndexRef.current = toIndex;
    setDraggingIndex(toIndex);
    setDragOverIndex(toIndex);
  };

  const moveQuestion = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === questions.length - 1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    reorderQuestions(index, targetIndex);
  };

  const handleDragStart = (index: number) => {
    draggedIndexRef.current = index;
    setDraggingIndex(index);
    setDragOverIndex(index);
  };

  const handleDragEnter = (index: number) => {
    const fromIndex = draggedIndexRef.current;
    if (fromIndex === null || fromIndex === index) return;
    reorderQuestions(fromIndex, index);
  };

  const handleDragEnd = () => {
    draggedIndexRef.current = null;
    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-maroon-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex rounded-2xl bg-slate-100 p-1">
          <button
            onClick={() => setActiveTab("survey")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "survey"
                ? "bg-white text-maroon-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            Survey Questions
          </button>
          <button
            onClick={() => setActiveTab("assessment")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "assessment"
                ? "bg-white text-maroon-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            Assessment Questions
          </button>
        </div>

        <div className="flex items-center gap-3">
          {success && (
            <div className="flex items-center gap-2 text-sm font-medium text-green-600 animate-fade-in">
              <CheckCircle2 className="h-4 w-4" />
              Saved successfully
            </div>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 rounded-2xl bg-maroon-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-maroon-200 transition hover:bg-maroon-700 active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-600">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      <div className="space-y-4">
        {questions.map((q, index) => (
          <div
            key={q.key}
            onDragEnter={() => handleDragEnter(index)}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverIndex(index);
            }}
            onDrop={(e) => {
              e.preventDefault();
              handleDragEnd();
            }}
            className={`group relative rounded-3xl border bg-white p-6 transition ${
              draggingIndex === index
                ? "border-maroon-300 opacity-70 shadow-lg shadow-maroon-100"
                : dragOverIndex === index
                  ? "border-maroon-200 shadow-md"
                  : "border-slate-200 hover:border-maroon-200 hover:shadow-md"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center gap-2 pt-1">
                <button
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", q.key);
                    handleDragStart(index);
                  }}
                  onDragEnd={handleDragEnd}
                  className="cursor-grab rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-maroon-600 active:cursor-grabbing"
                  aria-label={`Drag question ${index + 1} to reorder`}
                  title="Drag to reorder"
                >
                  <GripVertical className="h-5 w-5" />
                </button>
                <button
                  onClick={() => moveQuestion(index, "up")}
                  disabled={index === 0}
                  className="text-slate-400 transition hover:text-maroon-600 disabled:opacity-30"
                  aria-label={`Move question ${index + 1} up`}
                >
                  <GripVertical className="h-5 w-5 rotate-90" />
                </button>
                <button
                  onClick={() => moveQuestion(index, "down")}
                  disabled={index === questions.length - 1}
                  className="text-slate-400 transition hover:text-maroon-600 disabled:opacity-30"
                  aria-label={`Move question ${index + 1} down`}
                >
                  <GripVertical className="h-5 w-5 rotate-90" />
                </button>
              </div>

              <div className="flex-1 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-1">
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                      Question Label
                    </label>
                    <input
                      type="text"
                      value={q.label}
                      onChange={(e) => updateQuestion(index, { label: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/10"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                      Field Type
                    </label>
                    <select
                      value={q.type}
                      onChange={(e) => updateQuestion(index, { type: e.target.value as QuestionType })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/10"
                    >
                      <option value="text">Text</option>
                      <option value="select">Select / Dropdown</option>
                      <option value="radio">Radio Buttons</option>
                      <option value="checkbox">Checkboxes</option>
                      <option value="scale">Linear Scale</option>
                    </select>
                  </div>
                </div>

                {(q.type === "select" || q.type === "radio" || q.type === "checkbox") && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                        Options (separated by | )
                      </label>
                      <textarea
                        value={q.options?.join(" | ") || ""}
                        onChange={(e) =>
                          updateQuestion(index, {
                            options: e.target.value.split("|").map((o) => o.trim()).filter(Boolean),
                          })
                        }
                        rows={2}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/10"
                        placeholder="Option 1 | Option 2 | Option 3"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`other-${q.key}`}
                        checked={q.hasOther}
                        onChange={(e) => updateQuestion(index, { hasOther: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-maroon-600 focus:ring-maroon-500"
                      />
                      <label htmlFor={`other-${q.key}`} className="text-sm font-medium text-slate-700">
                        Include &quot;Other&quot; option
                      </label>
                    </div>
                  </div>
                )}

                {q.type === "text" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                      Placeholder
                    </label>
                    <input
                      type="text"
                      value={q.placeholder || ""}
                      onChange={(e) => updateQuestion(index, { placeholder: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/10"
                      placeholder="e.g. Describe your experience..."
                    />
                  </div>
                )}

                {q.type === "scale" && (
                  <div className="grid gap-4 sm:grid-cols-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                        Min
                      </label>
                      <input
                        type="number"
                        value={q.min || 1}
                        onChange={(e) => updateQuestion(index, { min: parseInt(e.target.value) })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/10"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                        Max
                      </label>
                      <input
                        type="number"
                        value={q.max || 5}
                        onChange={(e) => updateQuestion(index, { max: parseInt(e.target.value) })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/10"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                        Min Label
                      </label>
                      <input
                        type="text"
                        value={q.minLabel || ""}
                        onChange={(e) => updateQuestion(index, { minLabel: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/10"
                        placeholder="Not familiar"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                        Max Label
                      </label>
                      <input
                        type="text"
                        value={q.maxLabel || ""}
                        onChange={(e) => updateQuestion(index, { maxLabel: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm transition focus:border-maroon-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-maroon-500/10"
                        placeholder="Expert"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 opacity-0 transition group-hover:opacity-100">
                <button
                  onClick={() => removeQuestion(index)}
                  className="rounded-xl p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={addQuestion}
          className="flex w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-slate-200 py-6 text-sm font-semibold text-slate-400 transition hover:border-maroon-200 hover:bg-maroon-50/50 hover:text-maroon-600"
        >
          <Plus className="h-5 w-5" />
          Add New Question
        </button>
      </div>
    </div>
  );
}
