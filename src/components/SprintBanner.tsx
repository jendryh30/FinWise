"use client";

import { Sprint, Task } from "@/lib/types";
import { format, formatDistanceToNow, isPast } from "date-fns";
import { Target, Calendar, TrendingUp, AlertTriangle } from "lucide-react";

interface SprintBannerProps {
  sprint: Sprint | null;
  tasks: Task[];
}

export function SprintBanner({ sprint, tasks }: SprintBannerProps) {
  if (!sprint) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 text-sm">
        <AlertTriangle size={16} />
        <span>No active sprint. Go to the backlog to start a sprint.</span>
      </div>
    );
  }

  const sprintTasks = tasks.filter((t) => t.sprintId === sprint.id);
  const doneTasks = sprintTasks.filter((t) => t.status === "DONE");
  const totalPoints = sprintTasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const donePoints = doneTasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const progressPercent = sprintTasks.length > 0
    ? Math.round((doneTasks.length / sprintTasks.length) * 100)
    : 0;

  const endDate = sprint.endDate ? new Date(sprint.endDate) : null;
  const isOverdue = endDate && isPast(endDate);
  const timeLeft = endDate
    ? isOverdue
      ? `${formatDistanceToNow(endDate)} overdue`
      : `${formatDistanceToNow(endDate)} remaining`
    : null;

  return (
    <div className="bg-white border border-blue-200 rounded-xl p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        {/* Sprint info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-xs font-medium text-blue-600 uppercase tracking-wider">
              Active Sprint
            </span>
          </div>
          <h2 className="text-base font-bold text-gray-900">{sprint.name}</h2>
          {sprint.goal && (
            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
              <Target size={11} />
              {sprint.goal}
            </p>
          )}
        </div>

        {/* Metrics */}
        <div className="flex items-center gap-6">
          {/* Progress */}
          <div className="text-center">
            <div className="text-xl font-bold text-gray-900">{progressPercent}%</div>
            <div className="text-xs text-gray-400">Complete</div>
          </div>

          {/* Story points */}
          <div className="text-center">
            <div className="text-xl font-bold text-gray-900">{donePoints}/{totalPoints}</div>
            <div className="text-xs text-gray-400 flex items-center gap-0.5">
              <TrendingUp size={10} />
              Points
            </div>
          </div>

          {/* Tasks */}
          <div className="text-center">
            <div className="text-xl font-bold text-gray-900">
              {doneTasks.length}/{sprintTasks.length}
            </div>
            <div className="text-xs text-gray-400">Tasks</div>
          </div>
        </div>
      </div>

      {/* Progress Bar + Dates */}
      <div className="mt-3">
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-1.5 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <Calendar size={10} />
            {sprint.startDate
              ? `Started ${format(new Date(sprint.startDate), "MMM d")}`
              : "No start date"}
          </span>
          {endDate && (
            <span className={isOverdue ? "text-red-500 font-medium" : ""}>
              {isOverdue ? "Ended" : "Ends"} {format(endDate, "MMM d")}
              {timeLeft && ` · ${timeLeft}`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
