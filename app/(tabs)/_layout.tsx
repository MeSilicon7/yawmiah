import React from 'react';
import { Tabs } from 'expo-router';
import { CheckCircle2, BarChart3 } from 'lucide-react-native';

function TabBarIcon(props: { Icon: any; color: string }) {
  const { Icon, color } = props;
  return <Icon size={24} color={color} />;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#8B5CF6',
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="habits"
        options={{
          title: 'Habits',
          tabBarIcon: ({ color }) => (
            <TabBarIcon Icon={CheckCircle2} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Analytics',
          tabBarIcon: ({ color }) => (
            <TabBarIcon Icon={BarChart3} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
