import React, { useState } from 'react';
import { FlatList, Pressable } from 'react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Button, ButtonText, ButtonIcon } from '@/components/ui/button';
import { useHabits } from '@/hooks/useHabits';
import { Plus, Circle, CheckCircle2, Eye } from 'lucide-react-native';
import { Input, InputField } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog';
import { Habit } from '@/types/habit';
import { useRouter } from 'expo-router';

export default function HabitsScreen() {
  const router = useRouter();
  const { habits, entries, loading, toggleHabit, logMeasurable, deleteHabit } =
    useHabits();
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [measurableInput, setMeasurableInput] = useState<{
    [key: string]: string;
  }>({});

  const today = new Date().toISOString().split('T')[0];

  const isCompleted = (habitId: string) => {
    return entries.some(
      (e) => e.habitId === habitId && e.date === today && e.completed
    );
  };

  const getTodayValue = (habitId: string) => {
    const entry = entries.find((e) => e.habitId === habitId && e.date === today);
    return entry?.value || 0;
  };

  const handleMeasurableSubmit = (habitId: string) => {
    const value = parseFloat(measurableInput[habitId] || '0');
    if (value > 0) {
      logMeasurable(habitId, today, value);
      setMeasurableInput({ ...measurableInput, [habitId]: '' });
    }
  };

  const renderHabit = ({ item }: { item: Habit }) => {
    const completed = isCompleted(item.id);
    const todayValue = getTodayValue(item.id);

    return (
      <Box
        className="bg-background-0 rounded-2xl p-4 mb-3 border-2"
        style={{ borderColor: item.color }}
      >
        <Box className="flex-row justify-between items-start mb-3">
          <Box className="flex-1">
            <Heading size="md" className="mb-1">
              {item.name}
            </Heading>
            {item.description && (
              <Text size="sm" className="text-typography-500">
                {item.description}
              </Text>
            )}
          </Box>
          <Button
            size="xs"
            variant="outline"
            onPress={() => router.push(`/habit-details?id=${item.id}`)}
          >
            <ButtonIcon as={Eye} size="sm" />
            <ButtonText>View</ButtonText>
          </Button>
        </Box>

        {item.type === 'boolean' ? (
          <Pressable onPress={() => toggleHabit(item.id, today)}>
            <Box className="flex-row items-center gap-3">
              {completed ? (
                <CheckCircle2 size={32} color={item.color} />
              ) : (
                <Circle size={32} color="#D1D5DB" />
              )}
              <Text className="text-typography-700">
                {completed ? 'Completed today' : 'Mark as done'}
              </Text>
            </Box>
          </Pressable>
        ) : (
          <Box>
            <Box className="flex-row items-center gap-2 mb-2">
              <Input className="flex-1">
                <InputField
                  placeholder="0"
                  keyboardType="numeric"
                  value={measurableInput[item.id] || ''}
                  onChangeText={(text) =>
                    setMeasurableInput({ ...measurableInput, [item.id]: text })
                  }
                />
              </Input>
              <Text className="text-typography-500 min-w-[60px]">{item.unit}</Text>
              <Button
                size="sm"
                onPress={() => handleMeasurableSubmit(item.id)}
              >
                <ButtonText>Log</ButtonText>
              </Button>
            </Box>
            {todayValue > 0 && (
              <Text size="sm" className="text-typography-600">
                Today: {todayValue} {item.unit}
                {item.target && ` / ${item.target} ${item.unit}`}
              </Text>
            )}
          </Box>
        )}
      </Box>
    );
  };

  if (loading) {
    return (
      <Box className="flex-1 justify-center items-center bg-background-50">
        <Text>Loading...</Text>
      </Box>
    );
  }

  return (
    <Box className="flex-1 bg-background-50">
      <Box className="p-4">
        <Box className="flex-row justify-between items-center mb-4">
          <Heading size="xl">My Habit Lists</Heading>
          <Button
            size="sm"
            className="rounded-full"
            onPress={() => router.push('/add-habit')}
          >
            <ButtonIcon as={Plus} />
          </Button>
        </Box>

        {habits.length === 0 ? (
          <Box className="flex-1 justify-center items-center py-20">
            <Text className="text-typography-500 mb-4 text-center">
              No habits yet
            </Text>
            <Button onPress={() => router.push('/add-habit')}>
              <ButtonIcon as={Plus} />
              <ButtonText>Add Your First Habit</ButtonText>
            </Button>
          </Box>
        ) : (
          <FlatList
            data={habits}
            renderItem={renderHabit}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </Box>

      <AlertDialog
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
      >
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading>Delete Habit</Heading>
          </AlertDialogHeader>
          <AlertDialogBody>
            <Text>Are you sure? All data for this habit will be lost.</Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button variant="outline" onPress={() => setDeleteConfirm(null)}>
              <ButtonText>Cancel</ButtonText>
            </Button>
            <Button
              onPress={() => {
                if (deleteConfirm) deleteHabit(deleteConfirm);
                setDeleteConfirm(null);
              }}
            >
              <ButtonText>Delete</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Box>
  );
}
