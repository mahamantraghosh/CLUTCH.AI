export interface Task {
  id: string;
  title: string;
  deadline: string; // e.g. "2026-06-28T14:00"
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  category: "Exam" | "Assignment" | "Meeting" | "Bill" | "Pitch" | "Other";
  status: "pending" | "completed";
  estimatedMinutes: number;
  stressContribution: number; // 0 - 100
}

export interface DeliveryItem {
  id: string;
  name: string;
  description: string;
  price: string;
  deliveryTime: string; // e.g., "10 mins"
  iconName: string;
  items: string[];
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  completedToday: boolean;
  frequency: string;
}

export interface SavedScene {
  id: string;
  query: string;
  title: string;
  source: string;
  lyricsOrQuote: string;
  hypeScore: number;
  takeaway: string;
}

export interface AgentStep {
  stepId: number;
  title: string;
  description: string;
  status: "pending" | "running" | "completed" | "failed";
  resultText?: string;
}

export interface AgentRun {
  id: string;
  goal: string;
  status: "idle" | "planning" | "running" | "done";
  estimatedTimeMinutes: number;
  difficulty: string;
  steps: AgentStep[];
  currentStepIndex: number;
  terminalLogs: string[];
  summary?: string;
}

export interface HomeworkQuery {
  id: string;
  subject: string;
  question: string;
  answer?: string;
  loading: boolean;
}
