"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Project, Task, TaskStatus, Sprint } from "@/lib/types";
import { KanbanBoard } from "@/components/KanbanBoard";
import { SprintBanner } from "@/components/SprintBanner";
import { AIAgentPanel } from "@/components/AIAgentPanel";
import { CreateTaskModal } from "@/components/CreateTaskModal";
import { Brain, Plus, ListTodo, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface BoardClientProps {
  project: Project & { tasks: Task[]; sprints: Sprint[] };
}

export function BoardClient({ project }: BoardClientProps) {
  const router = useRouter();
  const [showAI, setShowAI] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createInitialStatus, setCreateInitialStatus] = useState<TaskStatus>("TODO");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [tasks, setTasks] = useState<Task[]>(project.tasks);

  const activeSprint = project.sprints.find((s) => s.status === "ACTIVE") || null;

  const handleAddTask = (status: TaskStatus) => {
    setCreateInitialStatus(status);
    setEditingTask(null);
    setShowCreateModal(true);
  };

  const handleTaskClick = (task: Task) => {
    setEditingTask(task);
    setShowCreateModal(true);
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

  return (
    <main className="flex-1 overflow-auto flex flex-col">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded">
                {project.key}
              </span>
              <h1 className="text-lg font-bold text-gray-900">{project.name}</h1>
            </div>
            {project.description && (
              <p className="text-xs text-gray-500 mt-0.5">{project.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/projects/${project.id}/backlog`}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ListTodo size={14} />
            Backlog
          </Link>

          <button
            onClick={() => handleAddTask("TODO")}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Plus size={14} />
            Add Task
          </button>

          <button
            onClick={() => setShowAI(!showAI)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
              showAI
                ? "bg-violet-600 text-white"
                : "bg-violet-50 text-violet-700 hover:bg-violet-100"
            }`}
          >
            <Brain size={14} />
            AI Agent
          </button>
        </div>
      </div>

      {/* Board area */}
      <div className={`flex-1 overflow-auto p-6 ${showAI ? "mr-96" : ""} transition-all`}>
        {/* Sprint Banner */}
        <div className="mb-6">
          <SprintBanner sprint={activeSprint} tasks={tasks} />
        </div>

        {/* Kanban Board */}
        <KanbanBoard
          initialTasks={tasks}
          onTaskClick={handleTaskClick}
          onAddTask={handleAddTask}
        />
      </div>

      {/* AI Panel */}
      {showAI && (
        <AIAgentPanel projectId={project.id} onClose={() => setShowAI(false)} />
      )}

      {/* Create/Edit Task Modal */}
      {showCreateModal && (
        <CreateTaskModal
          projectId={project.id}
          sprints={project.sprints}
          initialStatus={createInitialStatus}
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
