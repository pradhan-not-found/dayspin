import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { ChartColumn, ListTodo, Sun } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { colors, fonts } from '@/theme';

/** Frosted glass tab bar floating over the content. */
function GlassBar() {
  return (
    <View style={StyleSheet.absoluteFill}>
      <BlurView intensity={60} tint="light" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.72)' }]} />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.secondary,
        tabBarLabelStyle: { fontFamily: fonts.sansMedium, fontSize: 12 },
        tabBarBackground: () => <GlassBar />,
        tabBarStyle: {
          position: 'absolute',
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: 'rgba(11,11,15,0.08)',
          backgroundColor: 'transparent',
          elevation: 0,
        },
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
