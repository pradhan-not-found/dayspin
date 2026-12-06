import * as Crypto from 'expo-crypto';
import { db, type UserRow } from './db';

export type User = { id: string; email: string; name: string };

export class AuthError extends Error {
  constructor(public field: 'email' | 'password' | 'name' | 'form', message: string) {
    super(message);
  }
}

const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');

/** Salted, stretched SHA-256. Local-only accounts: this protects the stored value, not a server. */
async function hashPassword(password: string, salt: string) {
  let h = `${salt}:${password}`;
  for (let i = 0; i < 2000; i++) h = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, h + salt);
  return h;
}

const publicUser = (u: UserRow): User => ({ id: u.id, email: u.email, name: u.name });
export const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

export async function signUp(name: string, email: string, password: string): Promise<User> {
  const n = name.trim();
  const e = email.trim().toLowerCase();
  if (!n) throw new AuthError('name', 'Tell us what to call you.');
  if (!isEmail(e)) throw new AuthError('email', 'Enter a valid email address.');
  if (password.length < 8) throw new AuthError('password', 'Use at least 8 characters.');
  if (await db.findByEmail(e)) throw new AuthError('email', 'An account with this email already exists. Log in instead.');
  const salt = toHex(Crypto.getRandomBytes(16));
  const row: UserRow = {
    id: Crypto.randomUUID(),
    email: e,
    name: n,
    salt,
    password_hash: await hashPassword(password, salt),
    created_at: new Date().toISOString(),
  };
  await db.insert(row);
  return publicUser(row);
}

export async function logIn(email: string, password: string): Promise<User> {
  const e = email.trim().toLowerCase();
  if (!isEmail(e)) throw new AuthError('email', 'Enter a valid email address.');
  if (!password) throw new AuthError('password', 'Enter your password.');
  const row = await db.findByEmail(e);
  if (!row || (await hashPassword(password, row.salt)) !== row.password_hash) {
    throw new AuthError('form', 'That email and password don’t match.');
  }
  return publicUser(row);
}

export async function userById(id: string): Promise<User | null> {
  const row = await db.findById(id);
  return row ? publicUser(row) : null;
}
