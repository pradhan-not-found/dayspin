import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProgressIcon, TasksIcon, TodayIcon } from '@/components/TabIcons';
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
  const insets = useSafeAreaInsets();
  // Explicit height so the icon and label always fit above the home indicator.
  const bottom = Math.max(insets.bottom, 10);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.secondary,
        tabBarLabelStyle: { fontFamily: fonts.sansMedium, fontSize: 11, lineHeight: 14, marginTop: 2 },
        tabBarBackground: () => <GlassBar />,
        tabBarStyle: {
          position: 'absolute',
          height: 66 + bottom,
          paddingTop: 8,
          paddingBottom: bottom,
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
        options={{ title: 'Today', tabBarIcon: ({ focused }) => <TodayIcon focused={focused} /> }}
      />
      <Tabs.Screen
        name="tasks"
        options={{ title: 'Tasks', tabBarIcon: ({ focused }) => <TasksIcon focused={focused} /> }}
      />
      <Tabs.Screen
        name="progress"
        options={{ title: 'Progress', tabBarIcon: ({ focused }) => <ProgressIcon focused={focused} /> }}
      />
    </Tabs>
  );
}
