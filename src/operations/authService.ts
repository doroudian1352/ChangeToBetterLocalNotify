import axios from "axios";
import { API_ROUTES } from "../routes/ApiRoute";
import { jwtDecode } from "jwt-decode";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import type { LoginResponse, AuthTokenModel } from "../types/LoginModels";
import { saveUserProfile, clearUserProfile } from "./utils/storage";

const sessionKey = "wellbeing.session";
const legacyKey = "login_token";
type Session = { token: string; email?: string; password?: string };

async function storeSession(session: Session) {
  if (await SecureStore.isAvailableAsync()) {
    await SecureStore.setItemAsync(sessionKey, JSON.stringify(session), {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    await AsyncStorage.removeItem(legacyKey);
  } else {
    // Web has no native keychain. Never write a password to general storage.
    await AsyncStorage.setItem(legacyKey, session.token);
  }
}

async function readSession(): Promise<Session | null> {
  if (await SecureStore.isAvailableAsync()) {
    const raw = await SecureStore.getItemAsync(sessionKey);
    if (raw) return JSON.parse(raw);
  }
  const token = await AsyncStorage.getItem(legacyKey);
  if (!token) return null;
  if (await SecureStore.isAvailableAsync()) {
    await storeSession({ token });
    await clearUserProfile();
  }
  return { token };
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await axios.post<LoginResponse>(API_ROUTES.Auth_Login, {
    email, password,
  }, { timeout: 15000 });
  if (data.isSuccess && data.data?.jwtToken) {
    const { jwtToken, userId, roles, name } = data.data;
    await storeSession({ token: jwtToken, email, password });
    await saveUserProfile({ userId, roles, name });
  }
  return data;
}

export async function logout(): Promise<void> {
  if (await SecureStore.isAvailableAsync()) await SecureStore.deleteItemAsync(sessionKey);
  await Promise.all([AsyncStorage.removeItem(legacyKey), clearUserProfile()]);
}

async function restoreToken(): Promise<string | null> {
  const session = await readSession();
  if (!session) return null;
  const { exp } = jwtDecode<{ exp?: number }>(session.token);
  if (!exp || exp * 1000 > Date.now()) return session.token;
  if (session.email && session.password) {
    try {
      const result = await login(session.email, session.password);
      if (result.isSuccess && result.data?.jwtToken) return result.data.jwtToken;
    } catch (error) {
      // Keep the saved session through temporary network or server failures.
      const status = (error as { response?: { status?: number } } | null)?.response?.status;
      if (status !== 401 && status !== 403) throw error;
    }
  }
  await logout();
  return null;
}

let restoring: Promise<string | null> | undefined;
export function getToken(): Promise<string | null> {
  restoring ??= restoreToken().finally(() => { restoring = undefined; });
  return restoring;
}

export async function getDecodedToken(): Promise<AuthTokenModel | null> {
  const token = await getToken();
  if (!token) return null;
  const decoded = jwtDecode<AuthTokenModel & { userid?: string; sub?: string; role?: string | string[] }>(token);
  return {
    userId: decoded.userid || decoded.sub || decoded.userId,
    email: decoded.email,
    roles: Array.isArray(decoded.role) ? decoded.role : decoded.role ? [decoded.role] : [],
    exp: decoded.exp,
    iat: decoded.iat,
  };
}
