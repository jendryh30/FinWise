"use client";

import { Draggable } from "@hello-pangea/dnd";
import { Task, Priority } from "@/lib/types";
import { format, isPast, isToday } from "date-fns";
import { Calendar, AlertCircle, User, Tag } from "lucide-react";

interface TaskCardProps {
  task: Task;
  index: number;
  onClick?: (task: Task) => void;
}

const priorityConfig: Record<Priority, { label: string; className: string; dotClass: string }> = {
  CRITICAL: {
    label: "Critical",
    className: "bg-red-100 text-red-700 border border-red-200",
    dotClass: "bg-red-500",
  },
  HIGH: {
    label: "High",
    className: "bg-orange-100 text-orange-700 border border-orange-200",
    dotClass: "bg-orange-500",
  },
  MEDIUM: {
    label: "Medium",
    className: "bg-blue-100 text-blue-700 border border-blue-200",
    dotClass: "bg-blue-500",
  },
  LOW: {
    label: "Low",
    className: "bg-gray-100 text-gray-600 border border-gray-200",
    dotClass: "bg-gray-400",
  },
};

function AssigneeAvatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const colors = [
    "bg-purple-500",
    "bg-blue-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-pink-500",
    "bg-indigo-500",
  ];
  const colorIndex = name.charCodeAt(0) % colors.length;

  return (
    <span
      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-medium ${colors[colorIndex]}`}
      title={name}
    >
      {initials}
    </span>
  );
}

export function TaskCard({ task, index, onClick }: TaskCardProps) {
  const priority = priorityConfig[task.priority as Priority] || priorityConfig.MEDIUM;
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDate && isPast(dueDate) && task.status !== "DONE";
  const isDueToday = dueDate && isToday(dueDate);
  const labels = task.labels ? task.labels.split(",").filter(Boolean) : [];

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick?.(task)}
          className={`bg-white rounded-lg border p-3 mb-2 cursor-pointer select-none transition-shadow
            ${snapshot.isDragging ? "shadow-lg border-blue-400 rotate-1" : "shadow-sm hover:shadow-md border-gray-200 hover:border-gray-300"}
            ${task.priority === "CRITICAL" ? "border-l-2 border-l-red-500" : ""}
          `}
        >
          {/* Priority Badge */}
          <div className="flex items-center justify-between mb-2">
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${priority.className}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${priority.dotClass}`} />
              {priority.label}
            </span>
            {task.storyPoints !== null && task.storyPoints !== undefined && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-xs font-bold">
                {task.storyPoints}
              </span>
            )}
          </div>

          {/* Title */}
          <p className="text-sm font-medium text-gray-900 leading-snug mb-2 line-clamp-2">
            {task.title}
          </p>

          {/* Labels */}
          {labels.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {labels.slice(0, 3).map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-0.5 text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded"
                >
                  <Tag size={9} />
                  {label.trim()}
                </span>
              ))}
              {labels.length > 3 && (
                <span className="text-xs text-gray-400">+{labels.length - 3}</span>
              )}
            </div>
          )}

          {/* Footer: assignee + due date */}
          <div className="flex items-center justify-between mt-1">
            <div className="flex items-center gap-1">
              {task.assignee ? (
                <AssigneeAvatar name={task.assignee} />
              ) : (
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100">
                  <User size={12} className="text-gray-400" />
                </span>
              )}
            </div>

            {dueDate && (
              <div
                className={`flex items-center gap-1 text-xs ${
                  isOverdue
                    ? "text-red-600 font-medium"
                    : isDueToday
                    ? "text-orange-600 font-medium"
                    : "text-gray-400"
                }`}
              >
                {isOverdue ? (
                  <AlertCircle size={11} />
                ) : (
                  <Calendar size={11} />
                )}
                {format(dueDate, "MMM d")}
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
