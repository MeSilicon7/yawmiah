import React from 'react';
import { FlatList } from 'react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { useHabits } from '@/hooks/useHabits';
import { Flame, Target, TrendingUp, Calendar } from 'lucide-react-native';

export default function AnalyticsScreen() {
  const { habits, getStats, loading } = useHabits();

  if (loading) {
    return (
      <Box className="flex-1 justify-center items-center bg-background-50">
        <Text>Loading...</Text>
      </Box>
    );
  }

  const renderHabitStats = ({ item }: { item: any }) => {
    const stats = getStats(item.id);

    return (
      <Box className="bg-background-0 rounded-2xl p-4 mb-3 border border-outline-100">
        <Heading size="md" className="mb-4" style={{ color: item.color }}>
          {item.name}
        </Heading>

        <Box className="gap-3">
          <Box className="flex-row items-center gap-3">
            <Flame size={20} color="#F59E0B" />
            <Text className="flex-1 text-typography-700">Current Streak</Text>
            <Text className="font-bold text-lg">{stats.currentStreak} days</Text>
          </Box>

          <Box className="flex-row items-center gap-3">
            <Target size={20} color="#8B5CF6" />
            <Text className="flex-1 text-typography-700">Longest Streak</Text>
            <Text className="font-bold text-lg">{stats.longestStreak} days</Text>
          </Box>

          <Box className="flex-row items-center gap-3">
            <Calendar size={20} color="#3B82F6" />
            <Text className="flex-1 text-typography-700">Total Completions</Text>
            <Text className="font-bold text-lg">{stats.totalCompletions}</Text>
          </Box>

          <Box className="flex-row items-center gap-3">
            <TrendingUp size={20} color="#10B981" />
            <Text className="flex-1 text-typography-700">30-Day Rate</Text>
            <Text className="font-bold text-lg">
              {stats.completionRate.toFixed(0)}%
            </Text>
          </Box>

          {stats.averageValue !== undefined && (
            <Box className="flex-row items-center gap-3 mt-2 pt-3 border-t border-outline-100">
              <Text className="flex-1 text-typography-700">Average Value</Text>
              <Text className="font-bold text-lg">
                {stats.averageValue.toFixed(1)} {item.unit}
              </Text>
            </Box>
          )}
        </Box>
      </Box>
    );
  };

  if (habits.length === 0) {
    return (
      <Box className="flex-1 justify-center items-center bg-background-50 p-4">
        <Text className="text-typography-500 text-center">
          Add habits to see analytics
        </Text>
      </Box>
    );
  }

  return (
    <Box className="flex-1 bg-background-50 p-4">
      <Heading size="xl" className="mb-4">
        Your Progress
      </Heading>
      <FlatList
        data={habits}
        renderItem={renderHabitStats}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </Box>
  );
}
