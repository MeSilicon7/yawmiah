import { useState, useEffect } from 'react';
import { Habit, HabitEntry, HabitStats } from '@/types/habit';
import { storage } from '@/utils/storage';

export const useHabits = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<HabitEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [loadedHabits, loadedEntries] = await Promise.all([
      storage.getHabits(),
      storage.getEntries(),
    ]);
    setHabits(loadedHabits);
    setEntries(loadedEntries);
    setLoading(false);
  };

  const addHabit = async (habit: Omit<Habit, 'id' | 'createdAt'>) => {
    const newHabit: Habit = {
      ...habit,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...habits, newHabit];
    setHabits(updated);
    await storage.saveHabits(updated);
  };

  const updateHabit = async (id: string, updates: Partial<Habit>) => {
    const updated = habits.map((h) => (h.id === id ? { ...h, ...updates } : h));
    setHabits(updated);
    await storage.saveHabits(updated);
  };

  const deleteHabit = async (id: string) => {
    const updated = habits.filter((h) => h.id !== id);
    const updatedEntries = entries.filter((e) => e.habitId !== id);
    setHabits(updated);
    setEntries(updatedEntries);
    await Promise.all([
      storage.saveHabits(updated),
      storage.saveEntries(updatedEntries),
    ]);
  };

  const toggleHabit = async (habitId: string, date: string) => {
    const existing = entries.find(
      (e) => e.habitId === habitId && e.date === date
    );

    let updated: HabitEntry[];
    if (existing) {
      updated = entries.filter((e) => e.id !== existing.id);
    } else {
      const newEntry: HabitEntry = {
        id: Date.now().toString(),
        habitId,
        date,
        completed: true,
      };
      updated = [...entries, newEntry];
    }

    setEntries(updated);
    await storage.saveEntries(updated);
  };

  const logMeasurable = async (
    habitId: string,
    date: string,
    value: number
  ) => {
    const existing = entries.find(
      (e) => e.habitId === habitId && e.date === date
    );

    let updated: HabitEntry[];
    if (existing) {
      updated = entries.map((e) =>
        e.id === existing.id ? { ...e, value, completed: value > 0 } : e
      );
    } else {
      const newEntry: HabitEntry = {
        id: Date.now().toString(),
        habitId,
        date,
        completed: value > 0,
        value,
      };
      updated = [...entries, newEntry];
    }

    setEntries(updated);
    await storage.saveEntries(updated);
  };

  const getStats = (habitId: string): HabitStats => {
    const habitEntries = entries
      .filter((e) => e.habitId === habitId && e.completed)
      .sort((a, b) => a.date.localeCompare(b.date));

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Calculate streaks
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];

      const hasEntry = habitEntries.some((e) => e.date === dateStr);

      if (hasEntry) {
        tempStreak++;
        if (i === 0 || currentStreak > 0) currentStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 0;
        if (i === 0) currentStreak = 0;
      }
    }

    // Last 30 days completion rate
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    });

    const completedLast30 = habitEntries.filter((e) =>
      last30Days.includes(e.date)
    ).length;

    const completionRate = (completedLast30 / 30) * 100;

    // Average value for measurable habits
    const averageValue =
      habitEntries.length > 0
        ? habitEntries.reduce((sum, e) => sum + (e.value || 0), 0) /
          habitEntries.length
        : 0;

    return {
      habitId,
      currentStreak,
      longestStreak,
      totalCompletions: habitEntries.length,
      completionRate,
      averageValue: averageValue > 0 ? averageValue : undefined,
    };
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
    getStats,
  };
};
