import { Tabs } from 'expo-router';
import { ChartColumn, ListTodo, Sun } from 'lucide-react-native';
import { colors, fonts } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.secondary,
        tabBarLabelStyle: { fontFamily: fonts.sansMedium, fontSize: 12 },
        tabBarStyle: { borderTopColor: colors.hairline, backgroundColor: colors.bg, elevation: 0 },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Today', tabBarIcon: ({ color }) => <Sun size={22} color={color} strokeWidth={1.75} /> }}
      />
      <Tabs.Screen
        name="tasks"
        options={{ title: 'Tasks', tabBarIcon: ({ color }) => <ListTodo size={22} color={color} strokeWidth={1.75} /> }}
      />
      <Tabs.Screen
        name="progress"
        options={{ title: 'Progress', tabBarIcon: ({ color }) => <ChartColumn size={22} color={color} strokeWidth={1.75} /> }}
      />
    </Tabs>
  );
}
