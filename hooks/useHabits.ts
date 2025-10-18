import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Habit, HabitEntry, HabitStats } from '@/types/habit';

const HABITS_KEY = 'habits';
const ENTRIES_KEY = 'habit_entries';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<HabitEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [habitsData, entriesData] = await Promise.all([
        AsyncStorage.getItem(HABITS_KEY),
        AsyncStorage.getItem(ENTRIES_KEY),
      ]);
      if (habitsData) setHabits(JSON.parse(habitsData));
      if (entriesData) setEntries(JSON.parse(entriesData));
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveHabits = async (newHabits: Habit[]) => {
    setHabits(newHabits);
    await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(newHabits));
  };

  const saveEntries = async (newEntries: HabitEntry[]) => {
    setEntries(newEntries);
    await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(newEntries));
  };

  const scheduleNotification = async (habit: Habit) => {
    if (!habit.reminder.enabled) return;

    await Notifications.cancelAllScheduledNotificationsAsync();

    if (habit.reminder.type === 'time' && habit.reminder.time) {
      const [hours, minutes] = habit.reminder.time.split(':').map(Number);
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Habit Reminder',
          body: `Time to: ${habit.name}`,
          data: { habitId: habit.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
          repeats: true,
          hour: hours,
          minute: minutes,
        },
      });
    } else if (habit.reminder.type === 'frequency' && habit.reminder.frequency) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Habit Reminder',
          body: `Don't forget: ${habit.name}`,
          data: { habitId: habit.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: habit.reminder.frequency * 3600,
          repeats: true,
        },
      });
    }
  };

  const addHabit = async (habitData: Omit<Habit, 'id' | 'createdAt'>) => {
    const newHabit: Habit = {
      ...habitData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    await saveHabits([...habits, newHabit]);
    await scheduleNotification(newHabit);
  };

  const updateHabit = async (id: string, updates: Partial<Habit>) => {
    const updated = habits.map((h) => (h.id === id ? { ...h, ...updates } : h));
    await saveHabits(updated);
    const habit = updated.find((h) => h.id === id);
    if (habit) await scheduleNotification(habit);
  };

  const deleteHabit = async (id: string) => {
    await saveHabits(habits.filter((h) => h.id !== id));
    await saveEntries(entries.filter((e) => e.habitId !== id));
  };

  const toggleHabit = async (habitId: string, date: string) => {
    const existing = entries.find((e) => e.habitId === habitId && e.date === date);
    if (existing) {
      await saveEntries(
        entries.map((e) =>
          e.id === existing.id ? { ...e, completed: !e.completed } : e
        )
      );
    } else {
      const newEntry: HabitEntry = {
        id: Date.now().toString(),
        habitId,
        date,
        completed: true,
      };
      await saveEntries([...entries, newEntry]);
    }
  };

  const logMeasurable = async (habitId: string, date: string, value: number) => {
    const existing = entries.find((e) => e.habitId === habitId && e.date === date);
    if (existing) {
      await saveEntries(
        entries.map((e) =>
          e.id === existing.id ? { ...e, value: (e.value || 0) + value, completed: true } : e
        )
      );
    } else {
      const newEntry: HabitEntry = {
        id: Date.now().toString(),
        habitId,
        date,
        completed: true,
        value,
      };
      await saveEntries([...entries, newEntry]);
    }
  };

  const getHabitStats = (habitId: string): HabitStats => {
    const habitEntries = entries.filter((e) => e.habitId === habitId && e.completed).sort((a, b) => a.date.localeCompare(b.date));

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    const today = new Date();

    for (let i = habitEntries.length - 1; i >= 0; i--) {
      const entryDate = new Date(habitEntries[i].date);
      const daysDiff = Math.floor((today.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));

      if (i === habitEntries.length - 1 && daysDiff <= 1) {
        currentStreak = 1;
        tempStreak = 1;
      } else if (i < habitEntries.length - 1) {
        const prevDate = new Date(habitEntries[i + 1].date);
        const diff = Math.floor((prevDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diff === 1) {
          tempStreak++;
          if (i === habitEntries.length - 1 || daysDiff <= 1) currentStreak = tempStreak;
        } else {
          tempStreak = 1;
        }
      }
      longestStreak = Math.max(longestStreak, tempStreak);
    }

    const last30Days = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    const recentEntries = habitEntries.filter((e) => new Date(e.date) >= last30Days);
    const completionRate = (recentEntries.length / 30) * 100;

    const averageValue = habitEntries.length > 0
      ? habitEntries.reduce((sum, e) => sum + (e.value || 0), 0) / habitEntries.length
      : undefined;

    return {
      habitId,
      currentStreak,
      longestStreak,
      totalCompletions: habitEntries.length,
      completionRate,
      averageValue,
    };
  };

  const exportData = async () => {
    const data = { habits, entries };
    return JSON.stringify(data, null, 2);
  };

  const importData = async (jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.habits && data.entries) {
        await saveHabits(data.habits);
        await saveEntries(data.entries);
      }
    } catch (error) {
      throw new Error('Invalid import data');
    }
  };

  return {
    habits,
    entries,
    loading,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabit,
    logMeasurable,
    getHabitStats,
    exportData,
    importData,
  };
}
