import React, { useState } from 'react';
import { ScrollView, Pressable } from 'react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Button, ButtonText } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { useHabits } from '@/hooks/useHabits';
import { Calendar, Clock, Circle, CheckCircle2 } from 'lucide-react-native';

export default function UpcomingHabits() {
  const { habits, entries, toggleHabit, logMeasurable } = useHabits();
  const [measurableInput, setMeasurableInput] = useState<{ [key: string]: string }>({});

  const today = new Date().toISOString().split('T')[0];
  const todayDayName = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

  const getTodaysHabits = () => {
    return habits.filter((habit) => {
      if (habit.scheduleType === 'daily') return true;
      if (habit.scheduleType === 'weekly' && habit.weeklySchedule) {
        return habit.weeklySchedule[todayDayName as keyof typeof habit.weeklySchedule];
      }
      return false;
    });
  };

  const isCompleted = (habitId: string) => {
    return entries.some((e) => e.habitId === habitId && e.date === today && e.completed);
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

  const todaysHabits = getTodaysHabits();

  return (
    <ScrollView className="flex-1 bg-background-50">
      <Box className="p-6">
        <Heading size="xl" className="mb-6">Today's Schedule</Heading>
        
        {todaysHabits.length === 0 ? (
          <Box className="bg-background-0 rounded-2xl p-8 items-center">
            <Calendar size={48} color="#9CA3AF" />
            <Text className="text-typography-500 mt-4 text-center">
              No habits scheduled for today. Add habits from the habits list.
            </Text>
          </Box>
        ) : (
          todaysHabits.map((habit) => {
            const completed = isCompleted(habit.id);
            const todayValue = getTodayValue(habit.id);

            return (
              <Box
                key={habit.id}
                className="bg-background-0 rounded-xl p-4 mb-4 border-l-4"
                style={{ borderLeftColor: habit.color }}
              >
                <Box className="mb-3">
                  <Text className="font-medium text-typography-900 text-lg mb-1">
                    {habit.name}
                  </Text>
                  {habit.description && (
                    <Text size="sm" className="text-typography-500">
                      {habit.description}
                    </Text>
                  )}
                  {habit.reminder.enabled && (
                    <Box className="flex-row items-center gap-2 mt-2">
                      <Clock size={14} color="#6B7280" />
                      <Text size="sm" className="text-typography-500">
                        {habit.reminder.type === 'time'
                          ? `Reminder at ${habit.reminder.time}`
                          : `Every ${habit.reminder.frequency} hours`}
                      </Text>
                    </Box>
                  )}
                </Box>

                {habit.type === 'boolean' ? (
                  <Pressable onPress={() => toggleHabit(habit.id, today)}>
                    <Box className="flex-row items-center gap-3">
                      {completed ? (
                        <CheckCircle2 size={32} color={habit.color} />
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
                          value={measurableInput[habit.id] || ''}
                          onChangeText={(text) =>
                            setMeasurableInput({ ...measurableInput, [habit.id]: text })
                          }
                        />
                      </Input>
                      <Text className="text-typography-500 min-w-[60px]">{habit.unit}</Text>
                      <Button size="sm" onPress={() => handleMeasurableSubmit(habit.id)}>
                        <ButtonText>Log</ButtonText>
                      </Button>
                    </Box>
                    {todayValue > 0 && (
                      <Text size="sm" className="text-typography-600">
                        Today: {todayValue} {habit.unit}
                        {habit.target && ` / ${habit.target} ${habit.unit}`}
                      </Text>
                    )}
                  </Box>
                )}
              </Box>
            );
          })
        )}
      </Box>
    </ScrollView>
  );
}

