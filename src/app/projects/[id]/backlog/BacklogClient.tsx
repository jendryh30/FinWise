"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Project, Task, Sprint, Priority, TaskStatus } from "@/lib/types";
import { CreateTaskModal } from "@/components/CreateTaskModal";
import { format } from "date-fns";
import {
  Plus,
  LayoutGrid,
  Zap,
  ChevronDown,
  ChevronRight,
  Flag,
  User,
  Calendar,
  MoreHorizontal,
  Play,
} from "lucide-react";
import Link from "next/link";

interface BacklogClientProps {
  project: Project & { tasks: Task[]; sprints: Sprint[] };
}

const priorityColors: Record<Priority, string> = {
  CRITICAL: "text-red-600 bg-red-50",
  HIGH: "text-orange-600 bg-orange-50",
  MEDIUM: "text-blue-600 bg-blue-50",
  LOW: "text-gray-500 bg-gray-100",
};

const statusLabels: Record<TaskStatus, string> = {
  BACKLOG: "Backlog",
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

function TaskRow({
  task,
  onClick,
  onSprintAssign,
  sprints,
}: {
  task: Task;
  onClick: () => void;
  onSprintAssign: (taskId: string, sprintId: string | null) => void;
  sprints: Sprint[];
}) {
  const [assigningSprintOpen, setAssigningSprintOpen] = useState(false);

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 border-b border-gray-100 last:border-0 group">
      {/* Priority */}
      <span
        className={`flex-shrink-0 text-xs font-medium px-1.5 py-0.5 rounded ${
          priorityColors[task.priority as Priority] || priorityColors.MEDIUM
        }`}
      >
        {task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}
      </span>

      {/* Title */}
      <button
        onClick={onClick}
        className="flex-1 text-sm text-gray-800 text-left hover:text-violet-600 transition-colors truncate"
      >
        {task.title}
      </button>

      {/* Status */}
      <span className="flex-shrink-0 text-xs text-gray-500 hidden sm:block">
        {statusLabels[task.status as TaskStatus]}
      </span>

      {/* Story points */}
      {task.storyPoints !== null && task.storyPoints !== undefined ? (
        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-xs font-bold flex items-center justify-center">
          {task.storyPoints}
        </span>
      ) : (
        <span className="flex-shrink-0 w-5" />
      )}

      {/* Assignee */}
      {task.assignee ? (
        <span className="flex-shrink-0 text-xs text-gray-500 flex items-center gap-1">
          <User size={11} />
          {task.assignee}
        </span>
      ) : (
        <span className="flex-shrink-0 w-16" />
      )}

      {/* Due date */}
      {task.dueDate ? (
        <span className="flex-shrink-0 text-xs text-gray-400 flex items-center gap-1">
          <Calendar size={10} />
          {format(new Date(task.dueDate), "MMM d")}
        </span>
      ) : (
        <span className="flex-shrink-0 w-16" />
      )}

      {/* Sprint assign */}
      <div className="flex-shrink-0 relative">
        <button
          onClick={() => setAssigningSprintOpen(!assigningSprintOpen)}
          className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1 rounded hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100"
        >
          {task.sprintId ? "Move" : "Add to Sprint"}
        </button>
        {assigningSprintOpen && (
          <div className="absolute right-0 top-7 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10 py-1">
            <button
              onClick={() => {
                onSprintAssign(task.id, null);
                setAssigningSprintOpen(false);
              }}
              className="w-full text-left text-xs px-3 py-1.5 hover:bg-gray-50 text-gray-600"
            >
              Move to Backlog
            </button>
            {sprints.map((sprint) => (
              <button
                key={sprint.id}
                onClick={() => {
                  onSprintAssign(task.id, sprint.id);
                  setAssigningSprintOpen(false);
                }}
                className="w-full text-left text-xs px-3 py-1.5 hover:bg-gray-50 text-gray-600"
              >
                {sprint.name} {sprint.status === "ACTIVE" ? "(Active)" : ""}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SprintSection({
  sprint,
  tasks,
  onTaskClick,
  onSprintAssign,
  allSprints,
}: {
  sprint: Sprint | null;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onSprintAssign: (taskId: string, sprintId: string | null) => void;
  allSprints: Sprint[];
}) {
  const [collapsed, setCollapsed] = useState(false);
  const totalPoints = tasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);

  const label = sprint ? sprint.name : "Backlog";
  const isActive = sprint?.status === "ACTIVE";

  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-t-lg">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-2 flex-1 text-left"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
          <span className="text-sm font-semibold text-gray-800">{label}</span>
          {isActive && (
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Active
            </span>
          )}
          <span className="text-xs text-gray-400">
            {tasks.length} task{tasks.length !== 1 ? "s" : ""}
            {totalPoints > 0 ? ` · ${totalPoints} pts` : ""}
          </span>
        </button>

        {sprint?.goal && (
          <span className="text-xs text-gray-500 italic truncate max-w-xs">{sprint.goal}</span>
        )}
      </div>

      {!collapsed && (
        <div className="border border-t-0 border-gray-200 rounded-b-lg overflow-hidden">
          {tasks.length === 0 ? (
            <div className="flex items-center justify-center py-6 text-xs text-gray-400 italic bg-white">
              No tasks in this {sprint ? "sprint" : "backlog"}
            </div>
          ) : (
            tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onClick={() => onTaskClick(task)}
                onSprintAssign={onSprintAssign}
                sprints={allSprints}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function BacklogClient({ project }: BacklogClientProps) {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>(project.tasks);
  const [sprints, setSprints] = useState<Sprint[]>(project.sprints);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [creatingSprintName, setCreatingSprintName] = useState("");
  const [showNewSprint, setShowNewSprint] = useState(false);
  const [creatingSprint, setCreatingSprint] = useState(false);

  const activeSprint = sprints.find((s) => s.status === "ACTIVE") || null;

  const handleSprintAssign = async (taskId: string, sprintId: string | null) => {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sprintId }),
    });

    if (res.ok) {
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    }
  };

  const handleTaskSaved = (savedTask: Task) => {
    setTasks((prev) => {
      const idx = prev.findIndex((t) => t.id === savedTask.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = savedTask;
        return updated;
      }
      return [...prev, savedTask];
    });
    router.refresh();
  };

  const handleCreateSprint = async () => {
    if (!creatingSprintName.trim()) return;
    setCreatingSprint(true);
    try {
      const res = await fetch(`/api/projects/${project.id}/sprints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: creatingSprintName.trim(),
          status: "ACTIVE",
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        }),
      });
      if (res.ok) {
        const sprint = await res.json();
        setSprints((prev) =>
          prev.map((s) => (s.status === "ACTIVE" ? { ...s, status: "COMPLETED" as const } : s)).concat(sprint)
        );
        setCreatingSprintName("");
        setShowNewSprint(false);
      }
    } finally {
      setCreatingSprint(false);
    }
  };

  // Group tasks
  const backlogTasks = tasks.filter((t) => !t.sprintId);
  const sprintGroups = sprints
    .filter((s) => s.status !== "COMPLETED")
    .map((sprint) => ({
      sprint,
      tasks: tasks.filter((t) => t.sprintId === sprint.id),
    }));

  return (
    <main className="flex-1 overflow-auto">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={`/projects/${project.id}`}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <LayoutGrid size={16} className="text-gray-500" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-violet-600">{project.key}</span>
              <h1 className="text-lg font-bold text-gray-900">{project.name}</h1>
              <span className="text-gray-300">/</span>
              <span className="text-base font-medium text-gray-500">Backlog</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!activeSprint && !showNewSprint && (
            <button
              onClick={() => setShowNewSprint(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-200 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <Play size={14} />
              Start Sprint
            </button>
          )}

          <button
            onClick={() => {
              setEditingTask(null);
              setShowCreateModal(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition-colors"
          >
            <Plus size={14} />
            Create Task
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6">
        {/* Create Sprint */}
        {showNewSprint && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
            <Zap size={16} className="text-blue-600 flex-shrink-0" />
            <input
              type="text"
              value={creatingSprintName}
              onChange={(e) => setCreatingSprintName(e.target.value)}
              placeholder="Sprint name (e.g. Sprint 1)"
              className="flex-1 px-3 py-1.5 text-sm border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleCreateSprint()}
            />
            <button
              onClick={handleCreateSprint}
              disabled={creatingSprint}
              className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {creatingSprint ? "Creating..." : "Start Sprint"}
            </button>
            <button
              onClick={() => setShowNewSprint(false)}
              className="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-800"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Sprint sections */}
        {sprintGroups.map(({ sprint, tasks: sprintTasks }) => (
          <SprintSection
            key={sprint.id}
            sprint={sprint}
            tasks={sprintTasks}
            onTaskClick={(task) => {
              setEditingTask(task);
              setShowCreateModal(true);
            }}
            onSprintAssign={handleSprintAssign}
            allSprints={sprints.filter((s) => s.status !== "COMPLETED")}
          />
        ))}

        {/* Backlog section */}
        <SprintSection
          sprint={null}
          tasks={backlogTasks}
          onTaskClick={(task) => {
            setEditingTask(task);
            setShowCreateModal(true);
          }}
          onSprintAssign={handleSprintAssign}
          allSprints={sprints.filter((s) => s.status !== "COMPLETED")}
        />
      </div>

      {/* Modal */}
      {showCreateModal && (
        <CreateTaskModal
          projectId={project.id}
          sprints={sprints.filter((s) => s.status !== "COMPLETED")}
          task={editingTask}
          onClose={() => {
            setShowCreateModal(false);
            setEditingTask(null);
          }}
          onSave={handleTaskSaved}
        />
      )}
    </main>
  );
}
