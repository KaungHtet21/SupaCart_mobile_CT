import axios from 'axios';
import { Platform } from 'react-native';
import EncryptedStorage from '@react-native-async-storage/async-storage';
import { USER_SESSION } from '@/constants/CONFIG_KEYS';
import store from '@/src/stores/store';
import { loginData, userLogout } from '@/src/stores/Slices/usersSlice';

// Prefer EXPO_PUBLIC_API_URL; otherwise pick a sensible emulator default
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000');

export const apiClient = axios.create({ baseURL: API_BASE_URL });

apiClient.interceptors.request.use(async (config) => {
  const userSession = await EncryptedStorage.getItem(USER_SESSION);
	const parsedSession = userSession ? JSON.parse(userSession) : null;
	const	accessToken = parsedSession?.access_token || null;

  if (accessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

async function getStoredSession() {
  const raw = await EncryptedStorage.getItem(USER_SESSION);
  return raw ? JSON.parse(raw) : null;
}

async function setStoredSession(session: any) {
  await EncryptedStorage.setItem(USER_SESSION, JSON.stringify(session));
}

async function performRefresh(): Promise<string | null> {
  if (isRefreshing && refreshPromise) return refreshPromise;
  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const session = await getStoredSession();
      const refreshToken = session?.refresh_token;
      if (!refreshToken) return null;
      const { data } = await apiClient.post('/auth/refresh', { refreshToken });
      const newSession = {
        user: session?.user ?? null,
        access_token: data?.accessToken,
        refresh_token: session?.refresh_token,
      };
      await setStoredSession(newSession);
      store.dispatch(loginData(newSession));
      return data?.accessToken ?? null;
    } catch (e) {
      try {
        store.dispatch(userLogout());
      } catch {}
      try {
        await EncryptedStorage.removeItem(USER_SESSION);
      } catch {}
      return null;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error?.message && !error?.response) {
      console.warn('API network error:', error.message, '→ baseURL:', API_BASE_URL);
      return Promise.reject(error);
    }

    const originalRequest = error?.config;
    const status = error?.response?.status;
    const isAuthPath = typeof originalRequest?.url === 'string' &&
      (originalRequest.url.includes('/auth/login') || originalRequest.url.includes('/auth/refresh'));

    if (status === 401 && !isAuthPath && !originalRequest?._retry) {
      originalRequest._retry = true;
      const newAccessToken = await performRefresh();
      if (newAccessToken) {
        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      }
      // Refresh failed → reject to allow screens to react
    }

    return Promise.reject(error);
  }
);


