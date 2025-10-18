import React, { useState, useEffect } from 'react';
import { ScrollView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Button, ButtonText, ButtonIcon } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { Textarea, TextareaInput } from '@/components/ui/textarea';
import { useHabits } from '@/hooks/useHabits';
import { WeeklySchedule } from '@/types/habit';
import { Save, Check, Circle, CheckCircle2 } from 'lucide-react-native';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog';

const COLORS = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function HabitEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { habits, entries, updateHabit, toggleHabit, logMeasurable } = useHabits();

  const habit = habits.find((h) => h.id === id);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklySchedule>({
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: true,
    sunday: true,
  });
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [showSuccess, setShowSuccess] = useState(false);
  const [measurableInputs, setMeasurableInputs] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (habit) {
      setName(habit.name);
      setDescription(habit.description || '');
      setColor(habit.color);
      if (habit.weeklySchedule) {
        setWeeklySchedule(habit.weeklySchedule);
      }
      setReminderEnabled(habit.reminder.enabled);
      setReminderTime(habit.reminder.time || '09:00');
    }
  }, [habit]);

  if (!habit) {
    return (
      <Box className="flex-1 justify-center items-center bg-background-50">
        <Text>Habit not found</Text>
      </Box>
    );
  }

  const handleSave = async () => {
    if (!name.trim()) return;

    await updateHabit(habit.id, {
      name: name.trim(),
      description: description.trim(),
      color,
      weeklySchedule,
      reminder: {
        enabled: reminderEnabled,
        type: 'time',
        time: reminderTime,
      },
    });

    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      router.back();
    }, 1500);
  };

  const toggleDay = (day: keyof WeeklySchedule) => {
    setWeeklySchedule((prev) => ({ ...prev, [day]: !prev[day] }));
  };

  const getPastDays = () => {
    const days = [];
    const today = new Date();
    for (let i = 7; i >= 1; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const entry = entries.find((e) => e.habitId === habit.id && e.date === dateStr);
      days.push({
        date: dateStr,
        dateObj: date,
        completed: entry?.completed || false,
        value: entry?.value || 0,
      });
    }
    return days;
  };

  const pastDays = getPastDays();

  const handleMeasurableSubmit = (date: string) => {
    const value = parseFloat(measurableInputs[date] || '0');
    if (value > 0) {
      logMeasurable(habit.id, date, value);
      setMeasurableInputs({ ...measurableInputs, [date]: '' });
    }
  };

  return (
    <ScrollView className="flex-1 bg-background-50">
      <Box className="p-6">
        <Heading size="xl" className="mb-6">Edit Habit</Heading>

        <Box className="bg-background-0 rounded-2xl p-6 mb-4">
          <Text className="font-semibold mb-2">Habit Name</Text>
          <Input className="mb-4">
            <InputField value={name} onChangeText={setName} placeholder="Enter habit name" />
          </Input>

          <Text className="font-semibold mb-2">Description (Optional)</Text>
          <Textarea className="mb-4">
            <TextareaInput
              value={description}
              onChangeText={setDescription}
              placeholder="Add a description"
            />
          </Textarea>

          <Text className="font-semibold mb-2">Habit Type</Text>
          <Box className="bg-background-100 rounded-lg p-3 mb-4">
            <Text className="text-typography-600">
              {habit.type === 'boolean' ? 'Yes/No Habit' : `Measurable (${habit.unit})`}
            </Text>
            <Text className="text-xs text-typography-400 mt-1">Type cannot be changed</Text>
          </Box>

          <Text className="font-semibold mb-2">Color</Text>
          <Box className="flex-row gap-3 mb-4">
            {COLORS.map((c) => (
              <Pressable key={c} onPress={() => setColor(c)}>
                <Box
                  className="w-12 h-12 rounded-full items-center justify-center"
                  style={{ backgroundColor: c }}
                >
                  {color === c && <Check size={20} color="white" />}
                </Box>
              </Pressable>
            ))}
          </Box>

          <Text className="font-semibold mb-2">Weekly Schedule</Text>
          <Box className="flex-row flex-wrap gap-2 mb-4">
            {DAYS.map((day) => (
              <Pressable key={day} onPress={() => toggleDay(day as keyof WeeklySchedule)}>
                <Box
                  className="px-4 py-2 rounded-full"
                  style={{
                    backgroundColor: weeklySchedule[day as keyof WeeklySchedule]
                      ? color
                      : '#E5E7EB',
                  }}
                >
                  <Text
                    className={
                      weeklySchedule[day as keyof WeeklySchedule]
                        ? 'text-white capitalize'
                        : 'text-typography-600 capitalize'
                    }
                  >
                    {day.substring(0, 3)}
                  </Text>
                </Box>
              </Pressable>
            ))}
          </Box>

          <Text className="font-semibold mb-2">Daily Reminder</Text>
          <Pressable onPress={() => setReminderEnabled(!reminderEnabled)}>
            <Box className="flex-row items-center gap-3 mb-2">
              {reminderEnabled ? (
                <CheckCircle2 size={24} color={color} />
              ) : (
                <Circle size={24} color="#D1D5DB" />
              )}
              <Text>Enable reminder</Text>
            </Box>
          </Pressable>
          {reminderEnabled && (
            <Input className="mt-2">
              <InputField
                value={reminderTime}
                onChangeText={setReminderTime}
                placeholder="09:00"
              />
            </Input>
          )}
        </Box>

        <Box className="bg-background-0 rounded-2xl p-6 mb-4">
          <Heading size="md" className="mb-4">Fill Missing Days</Heading>
          <Text className="text-typography-500 mb-4 text-sm">
            Track progress for the past 7 days
          </Text>

          {pastDays.map((day) => (
            <Box key={day.date} className="mb-4 pb-4 border-b border-background-200">
              <Text className="font-semibold mb-2">
                {day.dateObj.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>

              {habit.type === 'boolean' ? (
                <Pressable onPress={() => toggleHabit(habit.id, day.date)}>
                  <Box className="flex-row items-center gap-3">
                    {day.completed ? (
                      <CheckCircle2 size={28} color={color} />
                    ) : (
                      <Circle size={28} color="#D1D5DB" />
                    )}
                    <Text className="text-typography-700">
                      {day.completed ? 'Completed' : 'Mark as done'}
                    </Text>
                  </Box>
                </Pressable>
              ) : (
                <Box>
                  <Box className="flex-row items-center gap-2">
                    <Input className="flex-1">
                      <InputField
                        placeholder="0"
                        keyboardType="numeric"
                        value={measurableInputs[day.date] || ''}
                        onChangeText={(text) =>
                          setMeasurableInputs({ ...measurableInputs, [day.date]: text })
                        }
                      />
                    </Input>
                    <Text className="text-typography-500 min-w-[60px]">{habit.unit}</Text>
                    <Button size="sm" onPress={() => handleMeasurableSubmit(day.date)}>
                      <ButtonText>Log</ButtonText>
                    </Button>
                  </Box>
                  {day.value > 0 && (
                    <Text size="sm" className="text-typography-600 mt-2">
                      Current: {day.value} {habit.unit}
                    </Text>
                  )}
                </Box>
              )}
            </Box>
          ))}
        </Box>

        <Button onPress={handleSave} className="mb-6">
          <ButtonIcon as={Save} />
          <ButtonText>Save Changes</ButtonText>
        </Button>
      </Box>

      <AlertDialog isOpen={showSuccess} onClose={() => setShowSuccess(false)}>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogBody>
            <Box className="items-center py-4">
              <CheckCircle2 size={48} color="#10B981" />
              <Text className="mt-4 text-lg font-semibold">Habit Updated!</Text>
            </Box>
          </AlertDialogBody>
        </AlertDialogContent>
      </AlertDialog>
    </ScrollView>
  );
}
