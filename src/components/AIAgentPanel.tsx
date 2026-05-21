"use client";

import { useState } from "react";
import { AIRecommendation } from "@/lib/types";
import { Brain, RefreshCw, X, Lightbulb, Star, AlertTriangle, CheckCircle } from "lucide-react";

interface AIAgentPanelProps {
  projectId: string;
  onClose: () => void;
}

export function AIAgentPanel({ projectId, onClose }: AIAgentPanelProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AIRecommendation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [setupMsg, setSetupMsg] = useState<string | null>(null);

  const fetchRecommendation = async () => {
    setLoading(true);
    setError(null);
    setSetupMsg(null);
    try {
      const res = await fetch("/api/agent/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });

      const json = await res.json();

      if (!res.ok) {
        if (json.setupInstructions) {
          setSetupMsg(json.setupInstructions);
        } else {
          setError(json.error || "Failed to get recommendation");
        }
        return;
      }

      setData(json);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white border-l border-gray-200 shadow-xl z-40 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white">
        <div className="flex items-center gap-2">
          <Brain size={18} />
          <h2 className="text-sm font-semibold">AI Agent</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchRecommendation}
            disabled={loading}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-white/20 hover:bg-white/30 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            {loading ? "Analyzing..." : "Refresh Analysis"}
          </button>
          <button onClick={onClose} className="p-1 rounded hover:bg-white/20 transition-colors">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Initial state */}
        {!data && !loading && !error && !setupMsg && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-violet-100 flex items-center justify-center">
              <Brain size={32} className="text-violet-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">AI Project Assistant</p>
              <p className="text-xs text-gray-500 mt-1 max-w-xs">
                Get intelligent recommendations on which tasks to prioritize based on sprint data,
                velocity, and blockers.
              </p>
            </div>
            <button
              onClick={fetchRecommendation}
              className="px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors"
            >
              Analyze Project
            </button>
          </div>
        )}

        {/* Setup instructions */}
        {setupMsg && (
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-700">API Key Required</p>
                <p className="text-xs text-amber-600 mt-1">{setupMsg}</p>
                <code className="block mt-2 text-xs bg-amber-100 p-2 rounded font-mono">
                  ANTHROPIC_API_KEY=sk-ant-...
                </code>
              </div>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchRecommendation}
              className="mt-2 text-xs text-red-600 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-4 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-20 bg-gray-200 rounded" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
            <div className="space-y-2">
              <div className="h-14 bg-gray-200 rounded" />
              <div className="h-14 bg-gray-200 rounded" />
              <div className="h-14 bg-gray-200 rounded" />
            </div>
            <div className="h-4 bg-gray-200 rounded w-2/3" />
            <div className="space-y-2">
              <div className="h-8 bg-gray-200 rounded" />
              <div className="h-8 bg-gray-200 rounded" />
              <div className="h-8 bg-gray-200 rounded" />
            </div>
          </div>
        )}

        {/* Results */}
        {data && !loading && (
          <div className="space-y-5">
            {/* Recommendation */}
            <div className="p-4 bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-200 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Star size={14} className="text-violet-600" />
                <h3 className="text-xs font-semibold text-violet-700 uppercase tracking-wider">
                  Recommendation
                </h3>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{data.recommendation}</p>
            </div>

            {/* Top Tasks */}
            {data.topTasks && data.topTasks.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Focus on These Tasks
                </h3>
                <div className="space-y-2">
                  {data.topTasks.map((task, i) => (
                    <div
                      key={task.id || i}
                      className="p-3 bg-white border border-gray-200 rounded-lg hover:border-violet-300 transition-colors"
                    >
                      <div className="flex items-start gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center mt-0.5">
                          {i + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">{task.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5 leading-snug">{task.reason}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Insights */}
            {data.insights && data.insights.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Insights
                </h3>
                <div className="space-y-2">
                  {data.insights.map((insight, i) => (
                    <div key={i} className="flex items-start gap-2 p-2.5 bg-gray-50 rounded-lg">
                      <Lightbulb size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-600 leading-snug">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-1.5 pt-2 text-xs text-gray-400">
              <CheckCircle size={11} />
              Analysis powered by Claude Sonnet
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
