import { IUser } from '@/types';

export type StoredUser = IUser & { password: string };

const USER_STORAGE_KEY = 'mock-users';

const STORAGE_ERRORS = {
  READ: 'Error reading users from storage',
  WRITE: 'Error writing users to storage',
} as const;

export class UserStorageService {
  private static isClient(): boolean {
    return typeof window !== 'undefined';
  }

  static readUsers(): StoredUser[] {
    if (!this.isClient()) return [];
    try {
      const data = localStorage.getItem(USER_STORAGE_KEY);
      return data ? (JSON.parse(data) as StoredUser[]) : [];
    } catch (error) {
      console.error(STORAGE_ERRORS.READ, error);
      return [];
    }
  }

  static writeUsers(users: StoredUser[]): void {
    if (!this.isClient()) return;
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
    } catch (error) {
      console.error(STORAGE_ERRORS.WRITE, error);
      throw new Error(STORAGE_ERRORS.WRITE);
    }
  }

  static userExists(email: string): boolean {
    const users = this.readUsers();
    return users.some((user) => user.email === email);
  }

  static findUserByCredentials(email: string, password: string): StoredUser | undefined {
    const users = this.readUsers();
    return users.find((user) => user.email === email && user.password === password);
  }

  static createUser(credentials: { name: string; email: string; password: string }): StoredUser {
    const randomId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const newUser: StoredUser = {
      id: randomId,
      name: credentials.name,
      email: credentials.email,
      password: credentials.password,
    };

    const users = this.readUsers();
    users.push(newUser);
    this.writeUsers(users);

    return newUser;
  }
}
