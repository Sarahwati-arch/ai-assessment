"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { 
  Users, 
  Wrench, 
  AlertTriangle, 
  Flame, 
  HeartHandshake, 
  Compass, 
  Plus, 
  Loader2 
} from "lucide-react";

interface SurveyInsightsData {
  totalRespondents: number;
  toolsUsed: Record<string, number>;
  biggestFriction: Record<string, number>;
  creativeTasks: Record<string, number>;
  aiSentiment: Record<string, number>;
  aiExperience: Record<string, number>;
  othersList: string[];
  customTools: Record<string, number>;
}

const DONUT_COLORS = ["#ef4444", "#f97316", "#eab308", "#3b82f6", "#10b981", "#8b5cf6"];

export default function SurveyInsights() {
  const [data, setData] = useState<SurveyInsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showOthers, setShowOthers] = useState(false);

  useEffect(() => {
    async function fetchInsights() {
      try {
        const res = await fetch("/api/survey-insights");
        if (!res.ok) {
          throw new Error("Failed to fetch survey insights data.");
        }
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    }
    fetchInsights();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-maroon-600" />
          <p className="mt-2 text-sm text-slate-500 font-medium">Aggregating Survey Responses...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-center shadow-sm">
        <AlertTriangle className="mx-auto h-12 w-12 text-red-500" />
        <h3 className="mt-4 text-lg font-bold text-slate-900">Failed to load survey insights</h3>
        <p className="mt-2 text-sm text-slate-600">{error || "Please try again later."}</p>
      </div>
    );
  }

  if (data.totalRespondents === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 mb-4">
          <Users className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900">No survey responses yet</h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Once people begin submitting survey forms, aggregate analytics will appear here.
        </p>
      </div>
    );
  }

  // --- Process Friction Donut Chart Data ---
  const frictionChartData = Object.entries(data.biggestFriction)
    .filter(([key]) => key !== "Unanswered")
    .map(([key, val]) => ({
      name: key,
      value: val,
    }))
    .sort((a, b) => b.value - a.value);

  // --- Calculate Regularly Uses AI (for scorecards) ---
  const usesRegularly = data.aiExperience["Use regularly as part of my workflow"] || 0;
  const usesOccasionally = data.aiExperience["Use occasionally for personal or work tasks"] || 0;
  const activePercent = data.totalRespondents > 0
    ? Math.round(((usesRegularly + usesOccasionally) / data.totalRespondents) * 100)
    : 0;

  // --- Sort Tools & Creative Tasks by Frequency ---
  const sortedTools = Object.entries(data.toolsUsed).sort((a, b) => b[1] - a[1]);
  const sortedTasks = Object.entries(data.creativeTasks).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Scorecard Widgets */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Respondents */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-maroon-50/50 to-white p-5 shadow-sm ring-1 ring-slate-100/80">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-maroon-100 to-maroon-50">
              <Users className="h-5 w-5 text-maroon-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{data.totalRespondents}</p>
              <p className="text-xs font-semibold text-slate-500">Total Respondents</p>
            </div>
          </div>
        </div>

        {/* AI Adoption Rate */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-50/50 to-white p-5 shadow-sm ring-1 ring-slate-100/80">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-violet-50">
              <Flame className="h-5 w-5 text-violet-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{activePercent}%</p>
              <p className="text-xs font-semibold text-slate-500">Active Adoption (Work/Personal)</p>
            </div>
          </div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-violet-500" style={{ width: `${activePercent}%` }} />
          </div>
        </div>

        {/* Top Tool Used */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-50/50 to-white p-5 shadow-sm ring-1 ring-slate-100/80">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-sky-50">
              <Wrench className="h-5 w-5 text-sky-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-bold text-slate-900 truncate" title={sortedTools[0]?.[0] || "N/A"}>
                {sortedTools[0]?.[0] || "N/A"}
              </p>
              <p className="text-xs font-semibold text-slate-500">Most Popular Tool</p>
            </div>
          </div>
        </div>

        {/* Top Friction Point */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-50/50 to-white p-5 shadow-sm ring-1 ring-slate-100/80">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-50">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-bold text-slate-900 truncate" title={frictionChartData[0]?.name || "N/A"}>
                {frictionChartData[0]?.name || "N/A"}
              </p>
              <p className="text-xs font-semibold text-slate-500">Top Blocker / Friction</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Graph Rows */}
      <div className="grid gap-6 lg:grid-cols-5">
        
        {/* Left Grid: Tool Familiarity List & Tasks Tried (3/5 Columns) */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Tools Used Box */}
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Wrench className="h-4 w-4 text-maroon-600" />
              Generative AI Tools Familiarity
            </h3>
            <p className="text-xs text-slate-400 mb-6">Percentage of respondents who have used each tool type</p>
            
            <div className="space-y-4">
              {sortedTools.map(([tool, count]) => {
                const pct = data.totalRespondents > 0 ? Math.round((count / data.totalRespondents) * 100) : 0;
                return (
                  <div key={tool} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700 truncate max-w-[80%]" title={tool}>{tool}</span>
                      <span className="text-slate-500">{pct}% ({count})</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-50">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-maroon-500 to-red-400 transition-all duration-700 ease-out" 
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Collapsible/Scrollable Section for aggregated "Other" tools, keeping UI clean */}
            {data.customTools && Object.keys(data.customTools).length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Specified "Other" Tools (Custom Inputs)
                </h4>
                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                  {Object.entries(data.customTools)
                    .sort((a, b) => b[1] - a[1])
                    .map(([tool, count]) => (
                      <span 
                        key={tool} 
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50/50 px-2.5 py-1 text-xs text-slate-600 font-medium"
                      >
                        <span className="font-semibold text-slate-800">{tool}</span>
                        <span className="h-4 w-4 shrink-0 rounded-full bg-slate-200/80 flex items-center justify-center text-[10px] text-slate-500 font-bold">
                          {count}
                        </span>
                      </span>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Creative Tasks Integration Box */}
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Compass className="h-4 w-4 text-violet-600" />
              Creative Tasks Experimented With
            </h3>
            <p className="text-xs text-slate-400 mb-6">Activities where respondents have tried incorporating Gen AI</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sortedTasks.map(([task, count]) => {
                const pct = data.totalRespondents > 0 ? Math.round((count / data.totalRespondents) * 100) : 0;
                return (
                  <div key={task} className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 transition-all hover:bg-slate-50">
                    <div className="text-xs font-semibold text-slate-700 mb-2 truncate" title={task}>
                      {task}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold text-slate-900">{pct}%</span>
                      <span className="text-[10px] text-slate-400">({count} votes)</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div 
                        className="h-full rounded-full bg-violet-600 transition-all duration-700" 
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Grid: Friction pie chart & Sentiment Breakdown (2/5 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Friction Point Pie Chart */}
          <div className="flex flex-col items-center justify-center rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h3 className="w-full text-sm font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Biggest Friction Points
            </h3>
            <p className="w-full text-xs text-slate-400 mb-4">Core obstacles faced when using AI tools</p>

            <div className="relative flex items-center justify-center">
              {frictionChartData.length === 0 ? (
                <div className="flex h-[190px] w-[190px] flex-col items-center justify-center rounded-full border border-dashed border-slate-200">
                  <span className="text-xs text-slate-400 font-semibold">No friction data</span>
                </div>
              ) : (
                <>
                  <ResponsiveContainer width={190} height={190}>
                    <PieChart>
                      <Pie
                        data={frictionChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                        animationBegin={0}
                        animationDuration={800}
                        animationEasing="ease-out"
                      >
                        {frictionChartData.map((entry, idx) => (
                          <Cell key={idx} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => {
                          const num = Number(value ?? 0);
                          const pct = data.totalRespondents > 0 
                            ? ((num / data.totalRespondents) * 100).toFixed(0) 
                            : "0";
                          return [`${num} (${pct}%)`, "Participants"];
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  
                  {/* Inner Donut Total */}
                  <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-bold text-slate-900">{data.totalRespondents}</span>
                    <span className="text-[9px] font-semibold text-slate-400">Total</span>
                  </div>
                </>
              )}
            </div>

            {/* Custom Pie Chart Legend */}
            <div className="mt-4 w-full space-y-2">
              {frictionChartData.map((item, idx) => {
                const pct = data.totalRespondents > 0 ? Math.round((item.value / data.totalRespondents) * 100) : 0;
                return (
                  <div key={item.name} className="flex items-start gap-2">
                    <span 
                      className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between text-xs font-medium text-slate-600">
                        <span className="truncate pr-2" title={item.name}>{item.name}</span>
                        <span className="shrink-0 font-semibold text-slate-500">{pct}% ({item.value})</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Sentiment Analysis Box */}
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
              <HeartHandshake className="h-4 w-4 text-emerald-600" />
              AI Sentiments & Feelings
            </h3>
            <p className="text-xs text-slate-400 mb-6">General mood of the creative team towards Generative AI</p>

            <div className="space-y-4">
              {Object.entries(data.aiSentiment)
                .filter(([key]) => key !== "Unanswered")
                .map(([sentiment, count]) => {
                  const pct = data.totalRespondents > 0 ? Math.round((count / data.totalRespondents) * 100) : 0;
                  return (
                    <div key={sentiment} className="flex items-center justify-between text-xs border-b border-slate-50 pb-2 last:border-0 last:pb-0">
                      <span className="text-slate-600 font-semibold truncate max-w-[70%]" title={sentiment}>{sentiment}</span>
                      <span className="shrink-0 rounded-xl bg-slate-50 px-2.5 py-1 text-slate-700 font-bold border border-slate-100">
                        {pct}% ({count})
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>

        </div>

      </div>

      {/* 3. Qualitative Custom Submissions ("Others") */}
      {data.othersList.length > 0 && (
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Plus className="h-4 w-4 text-indigo-600" />
                Custom Submissions & Specified Tools
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Other tools/friction answers written manually by participants</p>
            </div>
            <button 
              onClick={() => setShowOthers(!showOthers)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              {showOthers ? "Hide Details" : `Show (${data.othersList.length})`}
            </button>
          </div>

          {showOthers && (
            <div className="mt-4 flex flex-wrap gap-2 animate-fade-in">
              {data.othersList.map((item, idx) => (
                <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-1.5 text-xs text-slate-600 font-medium">
                  {item}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
