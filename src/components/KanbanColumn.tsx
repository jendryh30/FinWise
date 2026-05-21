"use client";

import { Droppable } from "@hello-pangea/dnd";
import { TaskCard } from "./TaskCard";
import { Task, TaskStatus } from "@/lib/types";
import { Plus } from "lucide-react";

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
  onAddTask?: (status: TaskStatus) => void;
}

const columnConfig: Record<TaskStatus, { label: string; headerClass: string; bgClass: string; countClass: string }> = {
  BACKLOG: {
    label: "Backlog",
    headerClass: "text-gray-600",
    bgClass: "bg-gray-50 border-gray-200",
    countClass: "bg-gray-200 text-gray-600",
  },
  TODO: {
    label: "To Do",
    headerClass: "text-slate-600",
    bgClass: "bg-slate-50 border-slate-200",
    countClass: "bg-slate-200 text-slate-600",
  },
  IN_PROGRESS: {
    label: "In Progress",
    headerClass: "text-blue-600",
    bgClass: "bg-blue-50 border-blue-200",
    countClass: "bg-blue-200 text-blue-700",
  },
  IN_REVIEW: {
    label: "In Review",
    headerClass: "text-purple-600",
    bgClass: "bg-purple-50 border-purple-200",
    countClass: "bg-purple-200 text-purple-700",
  },
  DONE: {
    label: "Done",
    headerClass: "text-green-600",
    bgClass: "bg-green-50 border-green-200",
    countClass: "bg-green-200 text-green-700",
  },
};

export function KanbanColumn({ status, tasks, onTaskClick, onAddTask }: KanbanColumnProps) {
  const config = columnConfig[status];

  return (
    <div className={`flex flex-col rounded-lg border ${config.bgClass} min-h-[500px] w-64 flex-shrink-0`}>
      {/* Column Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-inherit">
        <div className="flex items-center gap-2">
          <h3 className={`text-sm font-semibold uppercase tracking-wide ${config.headerClass}`}>
            {config.label}
          </h3>
          <span
            className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold ${config.countClass}`}
          >
            {tasks.length}
          </span>
        </div>
        {onAddTask && (
          <button
            onClick={() => onAddTask(status)}
            className="p-0.5 rounded hover:bg-white hover:shadow-sm transition-all"
            title="Add task"
          >
            <Plus size={14} className={config.headerClass} />
          </button>
        )}
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 p-2 transition-colors ${snapshot.isDraggingOver ? "bg-white/60" : ""}`}
          >
            {tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                onClick={onTaskClick}
              />
            ))}
            {provided.placeholder}
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex items-center justify-center h-20 text-xs text-gray-400 italic">
                No tasks
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}
