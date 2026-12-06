import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { dateAtMinutes, dayKey } from './date';
import type { DayRecord, Settings, Task } from './types';

export const supported = Platform.OS === 'ios' || Platform.OS === 'android';

export const CATEGORY_TASK = 'dayspin-task';
export const CATEGORY_REVIEW = 'dayspin-review';
export const ACTION = {
  start: 'start',
  done: 'done',
  snooze: 'snooze',
  reviewDone: 'review-done',
  reviewPartly: 'review-partly',
  reviewMissed: 'review-missed',
} as const;

const ID_MORNING = 'dayspin-morning';
const ID_EVENING = 'dayspin-evening';
const PLAN_PREFIX = 'dayspin-plan-';

export async function configureNotifications() {
  if (!supported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Daily plan',
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: '#2B4BFF',
    });
  }
  await Notifications.setNotificationCategoryAsync(CATEGORY_TASK, [
    { identifier: ACTION.start, buttonTitle: 'Start now', options: { opensAppToForeground: true } },
    { identifier: ACTION.done, buttonTitle: 'Mark done', options: { opensAppToForeground: false } },
    { identifier: ACTION.snooze, buttonTitle: 'In 15 min', options: { opensAppToForeground: false } },
  ]);
  await Notifications.setNotificationCategoryAsync(CATEGORY_REVIEW, [
    { identifier: ACTION.reviewDone, buttonTitle: 'Done', options: { opensAppToForeground: false } },
    { identifier: ACTION.reviewPartly, buttonTitle: 'Partly', options: { opensAppToForeground: false } },
    { identifier: ACTION.reviewMissed, buttonTitle: 'Not today', options: { opensAppToForeground: true } },
  ]);
}

export async function requestPermission(): Promise<boolean> {
  if (!supported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const res = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return res.granted;
}

const channel = Platform.OS === 'android' ? { channelId: 'default' } : {};

/**
 * Makes the scheduled notifications match the current state. Safe to call often:
 * it replaces everything Dayspin scheduled before.
 */
export async function syncNotifications(settings: Settings, today: DayRecord | undefined, tasks: Task[]) {
  if (!supported || !settings.notificationsEnabled) return;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith('dayspin-'))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );

  await Notifications.scheduleNotificationAsync({
    identifier: ID_MORNING,
    content: { title: 'Your day is waiting', body: 'A 20-second check-in, then spin your day.' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: settings.morning.hour,
      minute: settings.morning.minute,
      ...channel,
    },
  });

  const reviewDone = today?.outcome !== undefined && today.date === dayKey();
  if (!reviewDone) {
    // Once today's review is answered the daily reminder is left off; the next sync
    // (any app open on a later day) puts it back.
    await Notifications.scheduleNotificationAsync({
      identifier: ID_EVENING,
      content: {
        title: 'How did today go?',
        body: today ? `${titleOf(tasks, today.mainTaskId)}: done, partly, or not today?` : 'Take ten seconds to close the day.',
        categoryIdentifier: today ? CATEGORY_REVIEW : undefined,
        data: { kind: 'review' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.evening.hour,
        minute: settings.evening.minute,
        ...channel,
      },
    });
  }

  if (!today || today.outcome || today.date !== dayKey()) return;
  const now = Date.now();
  for (const item of today.plan) {
    if (item.kind === 'review' || !item.taskId) continue;
    if (item.kind === 'side' && today.sideDone.includes(item.taskId)) continue;
    const at = dateAtMinutes(today.date, item.start);
    const title = titleOf(tasks, item.taskId);
    if (at.getTime() > now + 30_000) {
      await Notifications.scheduleNotificationAsync({
        identifier: `${PLAN_PREFIX}${item.id}`,
        content: {
          title: item.kind === 'main' ? `Time for ${title}` : `Side task: ${title}`,
          body: item.kind === 'main' ? 'Your main task starts now. One focused block.' : 'A quick one that fits right now.',
          categoryIdentifier: CATEGORY_TASK,
          data: { kind: item.kind, taskId: item.taskId },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, ...channel },
      });
    }
    if (item.kind === 'main') {
      // A gentle follow-up after the block should have ended.
      const follow = dateAtMinutes(today.date, item.start + item.minutes + 30);
      if (follow.getTime() > now + 30_000) {
        await Notifications.scheduleNotificationAsync({
          identifier: `${PLAN_PREFIX}follow`,
          content: {
            title: `Still on ${title}?`,
            body: 'Mark it done, or give it 15 more minutes.',
            categoryIdentifier: CATEGORY_TASK,
            data: { kind: 'main', taskId: item.taskId },
          },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: follow, ...channel },
        });
      }
    }
  }
}

export async function snooze(title: string, taskId?: string) {
  if (!supported) return;
  await Notifications.scheduleNotificationAsync({
    identifier: `${PLAN_PREFIX}snooze-${Date.now()}`,
    content: {
      title,
      body: 'Fifteen minutes are up. Ready now?',
      categoryIdentifier: CATEGORY_TASK,
      data: { kind: 'main', taskId },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 15 * 60, ...channel },
  });
}

function titleOf(tasks: Task[], id?: string) {
  return tasks.find((t) => t.id === id)?.title ?? 'your task';
}
