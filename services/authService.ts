import AsyncStorage from "@react-native-async-storage/async-storage";
import * as bcrypt from "bcryptjs";
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";

const ACCOUNT_KEY = "isuna.local.account";
const PASSWORD_HASH_KEY = "isuna.auth.passwordHash";
const SESSION_KEY = "isuna.auth.session";

export type HouseholdStatus = "single" | "married";
export type Gender = "male" | "female" | "";

export interface LocalUser {
  id: string;
  fullName: string;
  email: string;
  householdStatus: HouseholdStatus;
  gender: Gender;
  createdAt: string;
}

interface AuthSession {
  userId: string;
  createdAt: string;
}

// Use Expo's cryptographically secure random generator for bcrypt.
bcrypt.setRandomFallback((length: number) =>
  Array.from(Crypto.getRandomBytes(length)),
);

async function getStoredUser(): Promise<LocalUser | null> {
  const storedUser = await AsyncStorage.getItem(ACCOUNT_KEY);

  if (!storedUser) {
    return null;
  }

  return JSON.parse(storedUser) as LocalUser;
}

export async function isEmailRegistered(email: string): Promise<boolean> {
  const user = await getStoredUser();

  return user?.email.toLowerCase() === email.trim().toLowerCase();
}

export async function registerUser(data: {
  fullName: string;
  email: string;
  password: string;
  householdStatus: HouseholdStatus;
  gender: Gender;
}): Promise<LocalUser> {
  const existingUser = await getStoredUser();

  if (existingUser) {
    throw new Error(
      "An account already exists on this device. Please sign in instead.",
    );
  }

  const normalizedEmail = data.email.trim().toLowerCase();

  const user: LocalUser = {
    id: Crypto.randomUUID(),
    fullName: data.fullName.trim(),
    email: normalizedEmail,
    householdStatus: data.householdStatus,
    gender: data.gender,
    createdAt: new Date().toISOString(),
  };

  const passwordHash = await bcrypt.hash(data.password, 12);

  const session: AuthSession = {
    userId: user.id,
    createdAt: new Date().toISOString(),
  };

  try {
    await SecureStore.setItemAsync(PASSWORD_HASH_KEY, passwordHash);
    await AsyncStorage.setItem(ACCOUNT_KEY, JSON.stringify(user));
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));

    return user;
  } catch {
    // Roll back partial registration if storage fails.
    await Promise.allSettled([
      SecureStore.deleteItemAsync(PASSWORD_HASH_KEY),
      SecureStore.deleteItemAsync(SESSION_KEY),
      AsyncStorage.removeItem(ACCOUNT_KEY),
    ]);

    throw new Error(
      "Your account could not be saved. Please try registering again.",
    );
  }
}

export async function loginUser(
  email: string,
  password: string,
): Promise<LocalUser> {
  const user = await getStoredUser();

  if (!user || user.email !== email.trim().toLowerCase()) {
    throw new Error("Invalid email or password.");
  }

  const storedHash = await SecureStore.getItemAsync(PASSWORD_HASH_KEY);

  if (!storedHash) {
    throw new Error("Your local account could not be verified.");
  }

  const passwordMatches = await bcrypt.compare(password, storedHash);

  if (!passwordMatches) {
    throw new Error("Invalid email or password.");
  }

  const session: AuthSession = {
    userId: user.id,
    createdAt: new Date().toISOString(),
  };

  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));

  return user;
}

export async function getCurrentUser(): Promise<LocalUser | null> {
  try {
    const [storedSession, user] = await Promise.all([
      SecureStore.getItemAsync(SESSION_KEY),
      getStoredUser(),
    ]);

    if (!storedSession || !user) {
      return null;
    }

    const session = JSON.parse(storedSession) as AuthSession;

    if (session.userId !== user.id) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

export async function logoutUser(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
