export type HabitType = 'boolean' | 'measurable';
export type ScheduleType = 'daily' | 'weekly';
export type ReminderType = 'time' | 'frequency';

export interface WeeklySchedule {
  monday: boolean;
  tuesday: boolean;
  wednesday: boolean;
  thursday: boolean;
  friday: boolean;
  saturday: boolean;
  sunday: boolean;
}

export interface Reminder {
  enabled: boolean;
  type: ReminderType;
  time?: string; // HH:mm format for time-based
  frequency?: number; // hours for frequency-based
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  type: HabitType;
  target?: number; // For measurable habits
  unit?: string; // e.g., "minutes", "km", "pages"
  color: string;
  createdAt: string;
  scheduleType: ScheduleType;
  weeklySchedule?: WeeklySchedule;
  reminder: Reminder;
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
