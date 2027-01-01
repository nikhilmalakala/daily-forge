import { Tabs } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { useApp } from '../../src/store/AppContext';

const icon = (symbol: string) => ({ color }: any) => <Text style={{ color, fontSize: 20 }}>{symbol}</Text>;
export default function TabsLayout() {
  const { theme } = useApp(); const c = theme.colors;
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: c.accent, tabBarInactiveTintColor: c.muted,
      tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border, height: 64, paddingBottom: 8, paddingTop: 6 },
      tabBarLabelStyle: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'HOME', tabBarIcon: icon('◆') }} />
      <Tabs.Screen name="tasks" options={{ title: 'TASKS', tabBarIcon: icon('⚔') }} />
      <Tabs.Screen name="fitness" options={{ title: 'FITNESS', tabBarIcon: icon('⬣') }} />
      <Tabs.Screen name="marketplace" options={{ title: 'MARKETPLACE', tabBarIcon: icon('◈') }} />
      <Tabs.Screen name="profile" options={{ title: 'PROFILE', tabBarIcon: icon('◎') }} />
    </Tabs>
  );
}
