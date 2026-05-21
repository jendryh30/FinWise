export type Priority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
export type TaskStatus = "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
export type SprintStatus = "PLANNING" | "ACTIVE" | "COMPLETED";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  key: string;
  createdAt: string;
  updatedAt: string;
  tasks?: Task[];
  sprints?: Sprint[];
}

export interface Sprint {
  id: string;
  name: string;
  goal: string | null;
  startDate: string | null;
  endDate: string | null;
  status: SprintStatus;
  projectId: string;
  tasks?: Task[];
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  storyPoints: number | null;
  assignee: string | null;
  dueDate: string | null;
  labels: string | null;
  order: number;
  projectId: string;
  sprintId: string | null;
  sprint?: Sprint | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface ProjectStats {
  project: Project;
  taskCounts: Record<TaskStatus, number>;
  activeSprint: Sprint | null;
  velocity: number;
  totalTasks: number;
}

export interface AIRecommendation {
  recommendation: string;
  topTasks: { id: string; title: string; reason: string }[];
  insights: string[];
}
