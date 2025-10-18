import React, { useState } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Button, ButtonText } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { Textarea, TextareaInput } from '@/components/ui/textarea';
import { Radio, RadioGroup, RadioIndicator, RadioLabel, RadioIcon } from '@/components/ui/radio';
import { Switch } from '@/components/ui/switch';
import { ScheduleType, ReminderType, WeeklySchedule } from '@/types/habit';
import { useHabits } from '@/hooks/useHabits';
import { useRouter } from 'expo-router';
import { Circle } from 'lucide-react-native';
import { ScrollView } from 'react-native';

const COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function AddHabitModal() {
  const router = useRouter();
  const { addHabit } = useHabits();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'boolean' | 'measurable'>('boolean');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [scheduleType, setScheduleType] = useState<ScheduleType>('daily');
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklySchedule>({
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false,
    sunday: false,
  });
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderType, setReminderType] = useState<ReminderType>('time');
  const [reminderTime, setReminderTime] = useState('09:00');
  const [reminderFrequency, setReminderFrequency] = useState('2');

  const handleSave = async () => {
    if (!name.trim()) return;

    await addHabit({
      name: name.trim(),
      description: description.trim(),
      type,
      target: type === 'measurable' && target ? parseFloat(target) : undefined,
      unit: type === 'measurable' ? unit.trim() : undefined,
      color,
      scheduleType,
      weeklySchedule: scheduleType === 'weekly' ? weeklySchedule : undefined,
      reminder: {
        enabled: reminderEnabled,
        type: reminderType,
        time: reminderType === 'time' ? reminderTime : undefined,
        frequency: reminderType === 'frequency' ? parseFloat(reminderFrequency) : undefined,
      },
    });

    router.back();
  };

  return (
    <ScrollView className="flex-1 bg-background-50">
      <Box className="p-6">
        <Box className="gap-4">
          <Box>
            <Text className="mb-2 text-typography-700 font-medium">Habit Name</Text>
            <Input>
              <InputField
                placeholder="e.g., Morning Exercise"
                value={name}
                onChangeText={setName}
              />
            </Input>
          </Box>

          <Box>
            <Text className="mb-2 text-typography-700 font-medium">Description (Optional)</Text>
            <Textarea>
              <TextareaInput
                placeholder="Why is this important?"
                value={description}
                onChangeText={setDescription}
              />
            </Textarea>
          </Box>

          <Box>
            <Text className="mb-3 text-typography-700 font-medium">Habit Type</Text>
            <RadioGroup value={type} onChange={setType}>
              <Radio value="boolean" className="mb-3">
                <RadioIndicator>
                  <RadioIcon as={Circle} />
                </RadioIndicator>
                <RadioLabel>Simple (Done/Not Done)</RadioLabel>
              </Radio>
              <Radio value="measurable">
                <RadioIndicator>
                  <RadioIcon as={Circle} />
                </RadioIndicator>
                <RadioLabel>Measurable (Track Progress)</RadioLabel>
              </Radio>
            </RadioGroup>
          </Box>

          {type === 'measurable' && (
            <Box className="flex-row gap-3">
              <Box className="flex-1">
                <Text className="mb-2 text-typography-700 font-medium">Target</Text>
                <Input>
                  <InputField
                    placeholder="30"
                    keyboardType="numeric"
                    value={target}
                    onChangeText={setTarget}
                  />
                </Input>
              </Box>
              <Box className="flex-1">
                <Text className="mb-2 text-typography-700 font-medium">Unit</Text>
                <Input>
                  <InputField
                    placeholder="minutes"
                    value={unit}
                    onChangeText={setUnit}
                  />
                </Input>
              </Box>
            </Box>
          )}

          <Box>
            <Text className="mb-3 text-typography-700 font-medium">Color</Text>
            <Box className="flex-row gap-3 flex-wrap">
              {COLORS.map((c) => (
                <Button
                  key={c}
                  onPress={() => setColor(c)}
                  className="w-12 h-12 rounded-full"
                  style={{
                    backgroundColor: c,
                    opacity: color === c ? 1 : 0.4,
                    transform: [{ scale: color === c ? 1.1 : 1 }],
                  }}
                >
                  <Text></Text>
                </Button>
              ))}
            </Box>
          </Box>

          <Box>
            <Text className="mb-3 text-typography-700 font-medium">Schedule</Text>
            <RadioGroup value={scheduleType} onChange={setScheduleType}>
              <Radio value="daily" className="mb-3">
                <RadioIndicator>
                  <RadioIcon as={Circle} />
                </RadioIndicator>
                <RadioLabel>Daily</RadioLabel>
              </Radio>
              <Radio value="weekly">
                <RadioIndicator>
                  <RadioIcon as={Circle} />
                </RadioIndicator>
                <RadioLabel>Specific Days</RadioLabel>
              </Radio>
            </RadioGroup>
          </Box>

          {scheduleType === 'weekly' && (
            <Box className="gap-2">
              {DAYS.map((day) => (
                <Box key={day} className="flex-row items-center justify-between py-2">
                  <Text className="capitalize text-typography-700">{day}</Text>
                  <Switch
                    value={weeklySchedule[day as keyof WeeklySchedule]}
                    onValueChange={(val) =>
                      setWeeklySchedule({ ...weeklySchedule, [day]: val })
                    }
                  />
                </Box>
              ))}
            </Box>
          )}

          <Box>
            <Box className="flex-row items-center justify-between mb-3">
              <Text className="text-typography-700 font-medium">Reminders</Text>
              <Switch value={reminderEnabled} onValueChange={setReminderEnabled} />
            </Box>

            {reminderEnabled && (
              <Box className="gap-3">
                <RadioGroup value={reminderType} onChange={setReminderType}>
                  <Radio value="time" className="mb-3">
                    <RadioIndicator>
                      <RadioIcon as={Circle} />
                    </RadioIndicator>
                    <RadioLabel>Specific Time</RadioLabel>
                  </Radio>
                  <Radio value="frequency">
                    <RadioIndicator>
                      <RadioIcon as={Circle} />
                    </RadioIndicator>
                    <RadioLabel>Every N Hours</RadioLabel>
                  </Radio>
                </RadioGroup>

                {reminderType === 'time' ? (
                  <Input>
                    <InputField
                      placeholder="09:00"
                      value={reminderTime}
                      onChangeText={setReminderTime}
                    />
                  </Input>
                ) : (
                  <Input>
                    <InputField
                      placeholder="2"
                      keyboardType="numeric"
                      value={reminderFrequency}
                      onChangeText={setReminderFrequency}
                    />
                  </Input>
                )}
              </Box>
            )}
          </Box>

          <Box className="flex-row gap-3 mt-4">
            <Button variant="outline" className="flex-1" onPress={() => router.back()}>
              <ButtonText>Cancel</ButtonText>
            </Button>
            <Button 
              className="flex-1" 
              onPress={handleSave}
              isDisabled={!name.trim()}
            >
              <ButtonText>Save Habit</ButtonText>
            </Button>
          </Box>
        </Box>
      </Box>
    </ScrollView>
  );
}
