// data/api/axios.instance.ts
import axios from 'axios';
import { secureDelete, secureGet } from '@/lib/store';
import { router } from 'expo-router';
import { useAuthStore } from '@/data/store/auth.storage';
import Constants from 'expo-constants';
import { resolveApiUrl } from '@/lib/api-url';

// En desarrollo usa la IP actual de la Mac (la del QR de Expo Go), aunque el .env tenga una vieja.
export const API_BASE_URL = resolveApiUrl(
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost',
  Constants.expoConfig?.hostUri,
  __DEV__,
);

let isLoggingOut = false;

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});


/* =============================== */
/* REQUEST INTERCEPTOR             */
/* =============================== */
axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await secureGet('authToken');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* =============================== */
/* RESPONSE INTERCEPTOR            */
/* =============================== */
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;

    if (__DEV__) {
      // 4xx son respuestas esperadas (validación, turno ocupado…) que la pantalla
      // ya muestra: warn, para no tapar la app con la pantalla roja de errores.
      (status && status < 500 ? console.warn : console.error)(
        `[axios] ${error.config?.method?.toUpperCase()} ${error.config?.baseURL}${error.config?.url}`,
        status ? `-> ${status}` : '-> no response (network error / timeout)',
        error?.response?.data ?? error.message,
      );
    }

    // --- 401 → logout automático (solo en rutas protegidas, no en login/register) ---
    const requestUrl = error.config?.url ?? '';
    const isAuthEndpoint = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isLoggingOut && !isAuthEndpoint) {
      isLoggingOut = true;

      await secureDelete('authToken');
      await secureDelete('user');

      const { clearUser, setAuthState } = useAuthStore.getState();
      clearUser();
      setAuthState('unauthorized');

      router.replace('/');

      isLoggingOut = false;
    }

    return Promise.reject(error);
  }
);
