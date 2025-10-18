import React, { useState } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Button, ButtonText } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { Textarea, TextareaInput } from '@/components/ui/textarea';
import { Radio, RadioGroup, RadioIndicator, RadioLabel, RadioIcon } from '@/components/ui/radio';
import { useHabits } from '@/hooks/useHabits';
import { useRouter } from 'expo-router';
import { Circle } from 'lucide-react-native';
import { ScrollView } from 'react-native';

const COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];

export default function AddHabitModal() {
  const router = useRouter();
  const { addHabit } = useHabits();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'boolean' | 'measurable'>('boolean');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('');
  const [color, setColor] = useState(COLORS[0]);

  const handleSave = async () => {
    if (!name.trim()) return;

    await addHabit({
      name: name.trim(),
      description: description.trim(),
      type,
      target: type === 'measurable' && target ? parseFloat(target) : undefined,
      unit: type === 'measurable' ? unit.trim() : undefined,
      color,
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
