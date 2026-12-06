import * as Updates from 'expo-updates';
import { create } from 'zustand';

/**
 * Over-the-air updates (EAS Update). On launch the app checks and downloads in
 * the background; the settings card shows the state and restarts into the new
 * version. Updates only run in release builds: in development, Expo Go and on
 * web, `Updates.isEnabled` is false and the card says so.
 */
export type UpdateStatus = 'idle' | 'checking' | 'downloading' | 'ready' | 'current' | 'error' | 'unavailable';

type State = { status: UpdateStatus; checkedAt: Date | null };

export const useUpdater = create<State>(() => ({
  status: Updates.isEnabled ? 'idle' : 'unavailable',
  checkedAt: null,
}));

let running = false;

/** Check for an update and, if there is one, download it in the background. */
export async function checkAndDownload() {
  if (!Updates.isEnabled || running) return;
  running = true;
  const set = useUpdater.setState;
  try {
    set({ status: 'checking' });
    const check = await Updates.checkForUpdateAsync();
    if (!check.isAvailable) {
      set({ status: 'current', checkedAt: new Date() });
      return;
    }
    set({ status: 'downloading' });
    const fetched = await Updates.fetchUpdateAsync();
    set({ status: fetched.isNew ? 'ready' : 'current', checkedAt: new Date() });
  } catch {
    set({ status: 'error', checkedAt: new Date() });
  } finally {
    running = false;
  }
}

/** Restart into the downloaded update. */
export function applyUpdate() {
  return Updates.reloadAsync();
}

/** What's running now, for the settings card. */
export function currentVersionLabel(appVersion: string) {
  const built = Updates.createdAt;
  if (!Updates.isEnabled || Updates.isEmbeddedLaunch || !built) return `Version ${appVersion}`;
  return `Version ${appVersion} · update ${built.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`;
}
