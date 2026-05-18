"use client";

import { useState, useEffect, useMemo } from "react";
import type { SheetRow } from "@/lib/types";
import { FileText, Search, Inbox, RefreshCw } from "lucide-react";

type TabKey = "survey" | "assessment";

export default function ResponsesViewer() {
  const [survey, setSurvey] = useState<SheetRow[]>([]);
  const [assessment, setAssessment] = useState<SheetRow[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>("survey");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/responses");
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Failed to fetch responses");
      }
      const json = await res.json();
      setSurvey(json.survey);
      setAssessment(json.assessment);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const data = activeTab === "survey" ? survey : assessment;

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter(
      (row) =>
        (row.name || "").toLowerCase().includes(q) ||
        (row.email || "").toLowerCase().includes(q) ||
        (row.department || "").toLowerCase().includes(q)
    );
  }, [data, search]);

  // Derive column headers from the first row of the unfiltered dataset.
  // fetchSheetData adds lowercase "name", "email", "department" aliases alongside
  // the original "Name", "Email", "Department" keys — filter them out to avoid duplicates.
  const headers = useMemo(() => {
    if (data.length === 0) return [];
    return Object.keys(data[0]).filter(
      (k) => !["name", "email", "department"].includes(k)
    );
  }, [data]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Sub-tab toggle */}
      <div className="flex items-center justify-between">
        <div className="flex rounded-2xl bg-slate-100 p-1">
          <button
            onClick={() => {
              setActiveTab("survey");
              setSearch("");
            }}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "survey"
                ? "bg-white text-maroon-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileText className="h-4 w-4" />
            Survey
          </button>
          <button
            onClick={() => {
              setActiveTab("assessment");
              setSearch("");
            }}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "assessment"
                ? "bg-white text-maroon-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileText className="h-4 w-4" />
            Assessment
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search name, email, department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-64 rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-700 placeholder:text-slate-400 focus:border-maroon-300 focus:outline-none focus:ring-2 focus:ring-maroon-100"
            />
          </div>

          {/* Refresh */}
          <button
            onClick={fetchData}
            disabled={loading}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="space-y-4">
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
            <Inbox className="h-7 w-7 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">
            {data.length === 0
              ? `No ${activeTab} responses yet`
              : "No matching results"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {data.length === 0
              ? `${activeTab === "survey" ? "Survey" : "Assessment"} form submissions will appear here.`
              : "Try a different search term."}
          </p>
        </div>
      )}

      {/* Table */}
      {!loading && !error && filtered.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="whitespace-nowrap px-4 py-3 font-semibold text-slate-600">
                    #
                  </th>
                  {headers.map((h) => (
                    <th
                      key={h}
                      className="whitespace-nowrap px-4 py-3 font-semibold text-slate-600"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-slate-50 transition hover:bg-slate-50/50"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                      {i + 1}
                    </td>
                    {headers.map((h) => (
                      <td
                        key={h}
                        className="whitespace-nowrap px-4 py-3 text-slate-700 max-w-xs truncate"
                        title={row[h] || ""}
                      >
                        {row[h] || ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Row count footer */}
          <div className="border-t border-slate-100 bg-slate-50/40 px-4 py-2 text-xs text-slate-500">
            {filtered.length} of {data.length}{" "}
            {activeTab === "survey" ? "survey" : "assessment"} response
            {data.length !== 1 ? "s" : ""}
          </div>
        </div>
      )}
    </div>
  );
}
