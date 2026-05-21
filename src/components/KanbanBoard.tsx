"use client";

import { useState, useCallback } from "react";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { KanbanColumn } from "./KanbanColumn";
import { Task, TaskStatus } from "@/lib/types";

const COLUMNS: TaskStatus[] = ["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];

interface KanbanBoardProps {
  initialTasks: Task[];
  onTaskClick?: (task: Task) => void;
  onAddTask?: (status: TaskStatus) => void;
}

export function KanbanBoard({ initialTasks, onTaskClick, onAddTask }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const getTasksByStatus = (status: TaskStatus) =>
    tasks
      .filter((t) => t.status === status)
      .sort((a, b) => a.order - b.order);

  const onDragEnd = useCallback(
    async (result: DropResult) => {
      const { destination, source, draggableId } = result;

      if (!destination) return;
      if (destination.droppableId === source.droppableId && destination.index === source.index) {
        return;
      }

      const newStatus = destination.droppableId as TaskStatus;
      const taskId = draggableId;

      // Optimistic update
      setTasks((prev) => {
        const updated = prev.map((t) => {
          if (t.id === taskId) {
            return {
              ...t,
              status: newStatus,
              order: destination.index,
              completedAt: newStatus === "DONE" && t.status !== "DONE" ? new Date().toISOString() : t.completedAt,
            };
          }
          // Reorder tasks in the destination column
          if (t.status === newStatus && t.id !== taskId) {
            if (t.order >= destination.index) {
              return { ...t, order: t.order + 1 };
            }
          }
          return t;
        });
        return updated;
      });

      // Persist to API
      try {
        await fetch(`/api/tasks/${taskId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus, order: destination.index }),
        });
      } catch (error) {
        console.error("Failed to update task:", error);
        // Revert on error
        setTasks(initialTasks);
      }
    },
    [initialTasks]
  );

  // Update tasks when initialTasks changes (e.g. after creating a new task)
  const [prevInitial, setPrevInitial] = useState(initialTasks);
  if (prevInitial !== initialTasks) {
    setPrevInitial(initialTasks);
    setTasks(initialTasks);
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={getTasksByStatus(status)}
            onTaskClick={onTaskClick}
            onAddTask={onAddTask}
          />
        ))}
      </div>
    </DragDropContext>
  );
}
