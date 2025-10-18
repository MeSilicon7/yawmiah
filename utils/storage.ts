import AsyncStorage from '@react-native-async-storage/async-storage';
import { Habit, HabitEntry } from '@/types/habit';

const HABITS_KEY = '@habits';
const ENTRIES_KEY = '@habit_entries';

export const storage = {
  async getHabits(): Promise<Habit[]> {
    const data = await AsyncStorage.getItem(HABITS_KEY);
    return data ? JSON.parse(data) : [];
  },

  async saveHabits(habits: Habit[]): Promise<void> {
    await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
  },

  async getEntries(): Promise<HabitEntry[]> {
    const data = await AsyncStorage.getItem(ENTRIES_KEY);
    return data ? JSON.parse(data) : [];
  },

  async saveEntries(entries: HabitEntry[]): Promise<void> {
    await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  },
};
