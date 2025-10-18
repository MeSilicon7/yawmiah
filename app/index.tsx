import React from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Button, ButtonText } from '@/components/ui/button';
import { useRouter } from 'expo-router';
import { CheckCircle2 } from 'lucide-react-native';

export default function Home() {
  const router = useRouter();
  
  return (
    <Box className="flex-1 bg-background-50 justify-center items-center p-6">
      <Box className="items-center mb-12">
        <CheckCircle2 size={80} color="#8B5CF6" />
        <Heading size="3xl" className="mt-6 text-center">
          Habit Tracker
        </Heading>
        <Text className="text-center text-typography-500 mt-4 max-w-sm">
          Build better habits, one day at a time. Track your progress and stay motivated.
        </Text>
      </Box>

      <Button
        size="lg"
        className="bg-primary-500 px-8 rounded-full"
        onPress={() => router.push('/(tabs)/upcoming')}
      >
        <ButtonText>Get Started</ButtonText>
      </Button>
    </Box>
  );
}
