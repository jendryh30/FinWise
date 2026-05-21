"use client";

import Link from "next/link";
import { Project, Sprint, Task, TaskStatus } from "@/lib/types";
import { format } from "date-fns";
import { Layers, Zap, Calendar, ArrowRight } from "lucide-react";

interface ProjectCardProps {
  project: Project & {
    tasks: Task[];
    sprints: Sprint[];
  };
}

export function ProjectCard({ project }: ProjectCardProps) {
  const activeSprint = project.sprints?.find((s) => s.status === "ACTIVE") || null;

  const taskCounts: Record<TaskStatus, number> = {
    BACKLOG: 0,
    TODO: 0,
    IN_PROGRESS: 0,
    IN_REVIEW: 0,
    DONE: 0,
  };

  for (const task of project.tasks || []) {
    taskCounts[task.status as TaskStatus]++;
  }

  const totalTasks = project.tasks?.length || 0;
  const doneTasks = taskCounts.DONE;
  const progressPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  // Velocity: tasks completed in last 14 days
  const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const velocity = (project.tasks || []).filter(
    (t) => t.status === "DONE" && t.completedAt && new Date(t.completedAt) >= fourteenDaysAgo
  ).length;

  const keyColors = [
    "from-violet-500 to-indigo-500",
    "from-blue-500 to-cyan-500",
    "from-green-500 to-emerald-500",
    "from-orange-500 to-amber-500",
    "from-pink-500 to-rose-500",
  ];
  const colorIndex = project.name.charCodeAt(0) % keyColors.length;

  return (
    <Link href={`/projects/${project.id}`}>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all cursor-pointer group overflow-hidden">
        {/* Header */}
        <div className={`h-2 bg-gradient-to-r ${keyColors[colorIndex]}`} />

        <div className="p-5">
          {/* Project key + name */}
          <div className="flex items-start justify-between mb-3">
            <div>
              <span
                className={`inline-block text-xs font-bold bg-gradient-to-r ${keyColors[colorIndex]} text-transparent bg-clip-text`}
              >
                {project.key}
              </span>
              <h3 className="text-base font-semibold text-gray-900 group-hover:text-violet-600 transition-colors">
                {project.name}
              </h3>
              {project.description && (
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{project.description}</p>
              )}
            </div>
            <ArrowRight
              size={16}
              className="text-gray-400 group-hover:text-violet-500 group-hover:translate-x-0.5 transition-all mt-1"
            />
          </div>

          {/* Progress bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
              <span>{doneTasks}/{totalTasks} tasks done</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${keyColors[colorIndex]} rounded-full transition-all`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="text-center">
              <div className="text-lg font-bold text-gray-800">{taskCounts.IN_PROGRESS}</div>
              <div className="text-xs text-gray-400">In Progress</div>
            </div>
            <div className="text-center border-x border-gray-100">
              <div className="text-lg font-bold text-gray-800">{taskCounts.IN_REVIEW}</div>
              <div className="text-xs text-gray-400">In Review</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600 flex items-center justify-center gap-1">
                <Zap size={14} />
                {velocity}
              </div>
              <div className="text-xs text-gray-400">Velocity</div>
            </div>
          </div>

          {/* Active sprint */}
          {activeSprint ? (
            <div className="flex items-center gap-2 p-2.5 bg-blue-50 border border-blue-100 rounded-lg">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-blue-700 truncate">{activeSprint.name}</p>
                {activeSprint.endDate && (
                  <p className="text-xs text-blue-500">
                    <Calendar size={9} className="inline mr-0.5" />
                    Ends {format(new Date(activeSprint.endDate), "MMM d")}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-lg">
              <Layers size={12} className="text-gray-400" />
              <span className="text-xs text-gray-400">No active sprint</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
