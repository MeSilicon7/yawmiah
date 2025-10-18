export type HabitType = 'boolean' | 'measurable';

export interface Habit {
  id: string;
  name: string;
  description?: string;
  type: HabitType;
  target?: number; // For measurable habits
  unit?: string; // e.g., "minutes", "km", "pages"
  color: string;
  createdAt: string;
}

export interface HabitEntry {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD format
  completed: boolean; // For boolean habits
  value?: number; // For measurable habits
}

export interface HabitStats {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completionRate: number; // Last 30 days
  averageValue?: number; // For measurable habits
}
