"use client";
import { IUser } from "@/types";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { UserStorageService } from '@/services/user-storage';


interface ICredentials {
  email: string;
  password: string;
  name?: string;
}

interface AuthState {
  user: IUser | null;
  isAuthenticated: boolean;
  login: (credentials: ICredentials) => Promise<void>;
  register: (credentials: ICredentials) => Promise<void>;
  logout: () => void;
}

interface StoredUser extends IUser {
  password: string;
}

const STORAGE_KEYS = {
  USERS: 'mock-users',
  AUTH: 'auth-storage',
} as const;

const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'Invalid credentials',
  USER_EXISTS: 'User already exists',
  MISSING_FIELDS: 'Missing required fields',
  STORAGE_READ: 'Error reading users from storage',
  STORAGE_WRITE: 'Error writing users to storage',
} as const;


 


function sanitizeUser(storedUser: StoredUser): IUser {
  const { id, name, email } = storedUser;
  return { id, name, email };
}

function validateRegistrationCredentials(
  credentials: ICredentials
): asserts credentials is Required<ICredentials> {
  if (!credentials.name || !credentials.email || !credentials.password) {
    throw new Error(AUTH_ERRORS.MISSING_FIELDS);
  }
}


export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      async login({ email, password }: ICredentials): Promise<void> {
        const foundUser = UserStorageService.findUserByCredentials(email, password);

        if (!foundUser) {
          throw new Error(AUTH_ERRORS.INVALID_CREDENTIALS);
        }

        set({
          user: sanitizeUser(foundUser),
          isAuthenticated: true,
        });
      },

      async register(credentials: ICredentials): Promise<void> {
        validateRegistrationCredentials(credentials);

        if (UserStorageService.userExists(credentials.email)) {
          throw new Error(AUTH_ERRORS.USER_EXISTS);
        }

        const newUser = UserStorageService.createUser(credentials as Required<ICredentials>);

        set({
          user: sanitizeUser(newUser),
          isAuthenticated: true,
        });
      },

      logout(): void {
        set({
          user: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: STORAGE_KEYS.AUTH,
      storage: createJSONStorage(() => localStorage),
    }
  )
);
