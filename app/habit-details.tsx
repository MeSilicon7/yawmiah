import React, { useState } from 'react';
import { ScrollView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Button, ButtonText, ButtonIcon } from '@/components/ui/button';
import { useHabits } from '@/hooks/useHabits';
import { Trash2, TrendingUp, Calendar, Award, Edit } from 'lucide-react-native';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog';

export default function HabitDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { habits, entries, deleteHabit, getHabitStats } = useHabits();
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const habit = habits.find((h) => h.id === id);
  const stats = id ? getHabitStats(id) : null;

  if (!habit || !stats) {
    return (
      <Box className="flex-1 justify-center items-center bg-background-50">
        <Text>Habit not found</Text>
      </Box>
    );
  }

  const handleDelete = async () => {
    await deleteHabit(habit.id);
    setDeleteConfirm(false);
    router.back();
  };

  const getCalendarDays = () => {
    const days = [];
    const today = new Date();
    for (let i = 39; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const entry = entries.find((e) => e.habitId === habit.id && e.date === dateStr);
      days.push({
        date: dateStr,
        day: date.getDate(),
        completed: entry?.completed || false,
      });
    }
    return days;
  };

  const calendarDays = getCalendarDays();

  return (
    <ScrollView className="flex-1 bg-background-50">
      <Box className="p-6">
        <Box className="bg-background-0 rounded-2xl p-6 mb-4" style={{ borderLeftWidth: 4, borderLeftColor: habit.color }}>
          <Box className="flex-row justify-between items-start mb-2">
            <Heading size="xl" className="flex-1">{habit.name}</Heading>
            <Button
              size="sm"
              variant="outline"
              onPress={() => router.push(`/habit-edit?id=${habit.id}`)}
            >
              <ButtonIcon as={Edit} size="sm" />
            </Button>
          </Box>
          {habit.description && (
            <Text className="text-typography-500">{habit.description}</Text>
          )}
        </Box>

        <Box className="bg-background-0 rounded-2xl p-6 mb-4">
          <Heading size="md" className="mb-4 flex-row items-center gap-2">
            <TrendingUp size={20} /> Statistics
          </Heading>
          <Box className="gap-3">
            <Box className="flex-row justify-between">
              <Text className="text-typography-600">Current Streak</Text>
              <Text className="font-bold">{stats.currentStreak} days</Text>
            </Box>
            <Box className="flex-row justify-between">
              <Text className="text-typography-600">Longest Streak</Text>
              <Text className="font-bold">{stats.longestStreak} days</Text>
            </Box>
            <Box className="flex-row justify-between">
              <Text className="text-typography-600">Total Completions</Text>
              <Text className="font-bold">{stats.totalCompletions}</Text>
            </Box>
            <Box className="flex-row justify-between">
              <Text className="text-typography-600">Completion Rate (30d)</Text>
              <Text className="font-bold">{stats.completionRate.toFixed(1)}%</Text>
            </Box>
            {stats.averageValue && (
              <Box className="flex-row justify-between">
                <Text className="text-typography-600">Average {habit.unit}</Text>
                <Text className="font-bold">{stats.averageValue.toFixed(1)}</Text>
              </Box>
            )}
          </Box>
        </Box>

        <Box className="bg-background-0 rounded-2xl p-6 mb-4">
          <Heading size="md" className="mb-4 flex-row items-center gap-2">
            <Calendar size={20} /> Last 40 Days
          </Heading>
          <Box className="flex-row flex-wrap gap-2">
            {calendarDays.map((day, idx) => (
              <Box
                key={idx}
                className="w-10 h-10 rounded items-center justify-center"
                style={{
                  backgroundColor: day.completed ? habit.color : '#E5E7EB',
                }}
              >
                <Text className={day.completed ? 'text-white text-xs' : 'text-typography-400 text-xs'}>
                  {day.day}
                </Text>
              </Box>
            ))}
          </Box>
        </Box>

        <Button
          variant="outline"
          className="border-red-500"
          onPress={() => setDeleteConfirm(true)}
        >
          <Trash2 size={20} color="#EF4444" />
          <ButtonText className="text-red-500 ml-2">Delete Habit</ButtonText>
        </Button>
      </Box>

      <AlertDialog isOpen={deleteConfirm} onClose={() => setDeleteConfirm(false)}>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading>Delete Habit</Heading>
          </AlertDialogHeader>
          <AlertDialogBody>
            <Text>
              Are you sure you want to delete "{habit.name}"? All data for this habit will be permanently lost.
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button variant="outline" onPress={() => setDeleteConfirm(false)}>
              <ButtonText>Cancel</ButtonText>
            </Button>
            <Button onPress={handleDelete}>
              <ButtonText>Delete</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ScrollView>
  );
}