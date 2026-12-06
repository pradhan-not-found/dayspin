/**
 * Local accounts database.
 *
 * Native: SQLite (expo-sqlite), one `users` table.
 * Web preview: the same API backed by AsyncStorage (browser storage), since SQLite on
 * web needs extra wasm/COOP setup.
 *
 * Everything stays on the device; there is no server.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export type UserRow = {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  salt: string;
  created_at: string;
};

type Db = {
  findByEmail: (email: string) => Promise<UserRow | null>;
  findById: (id: string) => Promise<UserRow | null>;
  insert: (u: UserRow) => Promise<void>;
  updateName: (id: string, name: string) => Promise<void>;
};

function sqliteDb(): Db {
  // Required lazily so web never loads the native module.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const SQLite = require('expo-sqlite') as typeof import('expo-sqlite');
  let ready: Promise<import('expo-sqlite').SQLiteDatabase> | null = null;
  const db = () =>
    (ready ??= SQLite.openDatabaseAsync('dayspin.db').then(async (d) => {
      await d.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY NOT NULL,
          email TEXT NOT NULL UNIQUE COLLATE NOCASE,
          name TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          salt TEXT NOT NULL,
          created_at TEXT NOT NULL
        );`);
      return d;
    }));
  return {
    findByEmail: async (email) => (await db()).getFirstAsync<UserRow>('SELECT * FROM users WHERE email = ?', email),
    findById: async (id) => (await db()).getFirstAsync<UserRow>('SELECT * FROM users WHERE id = ?', id),
    insert: async (u) => {
      await (await db()).runAsync(
        'INSERT INTO users (id, email, name, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        u.id, u.email, u.name, u.password_hash, u.salt, u.created_at,
      );
    },
    updateName: async (id, name) => {
      await (await db()).runAsync('UPDATE users SET name = ? WHERE id = ?', name, id);
    },
  };
}

function storageDb(): Db {
  const KEY = 'dayspin/users';
  const all = async (): Promise<UserRow[]> => JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]');
  const save = (rows: UserRow[]) => AsyncStorage.setItem(KEY, JSON.stringify(rows));
  return {
    findByEmail: async (email) => (await all()).find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null,
    findById: async (id) => (await all()).find((u) => u.id === id) ?? null,
    insert: async (u) => {
      const rows = await all();
      if (rows.some((r) => r.email.toLowerCase() === u.email.toLowerCase())) throw new Error('UNIQUE constraint failed');
      await save([...rows, u]);
    },
    updateName: async (id, name) => save((await all()).map((u) => (u.id === id ? { ...u, name } : u))),
  };
}

export const db: Db = Platform.OS === 'web' ? storageDb() : sqliteDb();
