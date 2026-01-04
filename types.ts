export enum Priority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
}

export interface SubTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface WebLink {
  id: string;
  title: string;
  url: string;
}

export interface Todo {
  id: string;
  text: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  category: string;
  createdAt: number;
  subTasks: SubTask[];
  links: WebLink[];
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  gradient: string;
}

export type ViewType = "all" | "today" | "upcoming" | "completed" | string;
