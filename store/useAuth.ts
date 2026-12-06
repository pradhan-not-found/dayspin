import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { userById, type User } from '@/lib/auth';
import { switchUserData } from './useStore';

const SESSION_KEY = 'dayspin/session';

type AuthState = {
  ready: boolean;
  user: User | null;
  /** Restores the saved session (if any) and loads that user's data. */
  restore: () => Promise<void>;
  startSession: (u: User) => Promise<void>;
  logOut: () => Promise<void>;
};

export const useAuth = create<AuthState>()((set) => ({
  ready: false,
  user: null,
  restore: async () => {
    const id = await AsyncStorage.getItem(SESSION_KEY);
    const user = id ? await userById(id) : null;
    await switchUserData(user?.id ?? null);
    set({ user, ready: true });
  },
  startSession: async (user) => {
    await AsyncStorage.setItem(SESSION_KEY, user.id);
    await switchUserData(user.id, user.name);
    set({ user });
  },
  logOut: async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    await switchUserData(null);
    set({ user: null });
  },
}));
