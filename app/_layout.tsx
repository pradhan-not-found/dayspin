import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
  InstrumentSans_500Medium_Italic,
  InstrumentSans_600SemiBold_Italic,
} from '@expo-google-fonts/instrument-sans';
import * as Notifications from 'expo-notifications';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { checkAndDownload } from '@/lib/updates';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { dayKey } from '@/lib/date';
import { ACTION, configureNotifications, snooze, supported, syncNotifications } from '@/lib/notifications';
import { useAuth } from '@/store/useAuth';
import { useStore } from '@/store/useStore';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

// Web: the app draws its own show-password control, so hide the browser's.
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = 'input::-ms-reveal,input::-ms-clear{display:none}';
  document.head.appendChild(style);
}

/** Full-bleed on every platform; screens cap their own content width (see MAX_W). */
const frame = Platform.OS === 'web' ? ({ flex: 1, overflow: 'hidden', backgroundColor: colors.bg } as const) : { flex: 1 };

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    InstrumentSans_700Bold,
    InstrumentSans_500Medium_Italic,
    InstrumentSans_600SemiBold_Italic,
  });
  const authReady = useAuth((s) => s.ready);
  const user = useAuth((s) => s.user);
  const hydrated = useStore((s) => s.hydrated);
  const onboarded = useStore((s) => s.settings.onboarded);
  const ready = fontsLoaded && authReady && hydrated;
  const inApp = !!user && onboarded;

  useEffect(() => {
    useAuth.getState().restore();
    // Fetch any new release in the background; it applies on restart or from Settings.
    checkAndDownload();
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  useNotificationSync(ready);
  useNotificationActions(ready);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={frame}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
          <Stack.Protected guard={inApp}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="spin" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="focus" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="review" options={{ presentation: 'modal' }} />
          </Stack.Protected>
          <Stack.Protected guard={!inApp}>
            <Stack.Screen name="onboarding" />
          </Stack.Protected>
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Keeps scheduled notifications in step with settings and today's plan. */
function useNotificationSync(ready: boolean) {
  useEffect(() => {
    if (!ready || !supported) return;
    configureNotifications();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const s = useStore.getState();
        if (!useAuth.getState().user) return;
        syncNotifications(s.settings, s.days[dayKey()], s.tasks).catch(() => {});
      }, 400);
    };
    run();
    const unsub = useStore.subscribe((s, prev) => {
      if (s.settings !== prev.settings || s.days !== prev.days || s.tasks !== prev.tasks) run();
    });
    return () => {
      unsub();
      clearTimeout(timer);
    };
  }, [ready]);
}

/** Buttons on notifications: start, mark done, snooze, and the evening review answers. */
function useNotificationActions(ready: boolean) {
  useEffect(() => {
    if (!ready || !supported) return;
    const handle = (r: Notifications.NotificationResponse) => {
      const s = useStore.getState();
      const today = s.days[dayKey()];
      const data = r.notification.request.content.data as { kind?: string; taskId?: string } | undefined;
      switch (r.actionIdentifier) {
        case ACTION.start:
          if (today) router.push('/focus');
          break;
        case ACTION.done:
          if (data?.kind === 'side' && data.taskId) s.toggleSideDone(data.taskId);
          else s.markMainDone();
          break;
        case ACTION.snooze:
          snooze(r.notification.request.content.title ?? 'Your task', data?.taskId);
          break;
        case ACTION.reviewDone:
          s.setOutcome('done');
          break;
        case ACTION.reviewPartly:
          s.setOutcome('partly');
          break;
        case ACTION.reviewMissed:
          router.push({ pathname: '/review', params: { preset: 'missed' } });
          break;
        default:
          if (data?.kind === 'review') router.push('/review');
      }
      Notifications.clearLastNotificationResponse();
    };
    const last = Notifications.getLastNotificationResponse();
    if (last) handle(last);
    const sub = Notifications.addNotificationResponseReceivedListener(handle);
    return () => sub.remove();
  }, [ready]);
}
