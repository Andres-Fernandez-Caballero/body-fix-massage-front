import { LoginSchemaType } from "@/contracts/schemas/auth/LoginSchema";
import { RegisterSchemaType } from "@/contracts/schemas/auth/RegisterSchema";
import { ResetPasswordSchemaType } from "@/contracts/schemas/auth/ResetPasswordSchema";
import { authApi } from "@/data/api/auth.api";
import { useAuthStore } from "@/data/store/auth.storage";
import { useCallback, useEffect, useState } from "react";
import { secureSafe, secureGet, secureDelete } from "@/lib/store";
import { parseApiError } from "@/data/api/api-errors";



export function useAuth() {
  const [errors, setErrors] = useState<string[]>([]);

  const setUser = useAuthStore((s) => s.setUser);
  const setToken = useAuthStore((s) => s.setToken);
  const clearUser = useAuthStore((s) => s.clearUser);
  const setAuthState = useAuthStore((s) => s.setAuthState);
  const setHydrated = useAuthStore((s) => s.setHydrated);

  // 🔹 Hydration inicial
  useEffect(() => {
    (async () => {
      const token = await secureGet("authToken");
      const user = await secureGet("user");


      if (token) setToken(token);
      if (user) {
        setUser(JSON.parse(user));
        setAuthState("authenticated");
      } else {
        setAuthState("unauthorized");
      }
      setHydrated();
    })();
  }, []);

  const register = useCallback(
    async (data: RegisterSchemaType): Promise<'authenticated' | 'unauthorized' | 'error'> => {
      setAuthState("processing");
      setErrors([]);

      try {
        const response = await authApi.register(data);
        const { token, user } = response.data;

        await secureSafe("authToken", token);
        await secureSafe("user", JSON.stringify(user));

        setToken(token);
        setUser(user);
        setAuthState("authenticated");
        return "authenticated";
      } catch (error: any) {
        const apiError = parseApiError(error);
        setErrors([apiError.message]);
        setAuthState("error");
        return "unauthorized";
      }
    }, []
  );

  const login = useCallback(
    async (data: LoginSchemaType): Promise<'authenticated' | 'unauthorized' | 'processing' | 'error'> => {
      setAuthState("processing");
      setErrors([]);

      try {
        const response = await authApi.login(data);

        const { token, user } = response.data;

        await secureSafe("authToken", token);
        await secureSafe("user", JSON.stringify(user));

        setToken(token);
        setUser(user);
        setAuthState("authenticated");
        // El registro de notificaciones push (web y nativo) lo hace app/_layout.tsx
        // cuando el estado pasa a "authenticated".
        return "authenticated";

      } catch (error: any) {
        const apiError = parseApiError(error);
        if (__DEV__) console.error("[login] failed:", apiError, error);
        setErrors([apiError.message]);
        setAuthState("error");
        return 'unauthorized'
      }

    }, []
  )

  const logout = useCallback(
    async () => {
      setAuthState("processing");
      try {
        await authApi.logout();
      } catch (error: any) {
        const apiError = parseApiError(error);
        setErrors([apiError.message]);
        setAuthState("error");
        throw apiError;
      } finally {
        await secureDelete("authToken");
        await secureDelete("user");
        setAuthState("unauthorized");
        setToken("");
        clearUser();
      }
    }, []
  );

  const updateProfile = useCallback(async (data: {
    name: string;
    email: string;
    current_password?: string;
    password?: string;
    password_confirmation?: string;
  }): Promise<'updated' | 'error'> => {
    try {
      const response = await authApi.updateProfile(data);
      const updatedUser = response.data.user;
      setUser(updatedUser);
      await secureSafe("user", JSON.stringify(updatedUser));
      return 'updated';
    } catch (error: any) {
      const apiError = parseApiError(error);
      setErrors([apiError.message]);
      return 'error';
    }
  }, []);

  const uploadProfilePhoto = useCallback(async (uri: string, mimeType: string, webFile?: File): Promise<'updated' | 'error'> => {
    try {
      const response = await authApi.uploadProfilePhoto(uri, mimeType, webFile);
      const updatedUser = response.data.user;
      setUser(updatedUser);
      await secureSafe("user", JSON.stringify(updatedUser));
      return 'updated';
    } catch (error: any) {
      const apiError = parseApiError(error);
      setErrors([apiError.message]);
      return 'error';
    }
  }, []);

  const forgotPassword = useCallback(async (email: string): Promise<'sent' | 'error'> => {
    try {
      await authApi.forgotPassword(email);
      return 'sent';
    } catch (error: any) {
      const apiError = parseApiError(error);
      setErrors([apiError.message]);
      return 'error';
    }
  }, []);

  const resetPassword = useCallback(async (data: ResetPasswordSchemaType): Promise<{ ok: true } | { ok: false; message: string }> => {
    try {
      await authApi.resetPassword(data);
      return { ok: true };
    } catch (error: any) {
      const apiError = parseApiError(error);
      setErrors([apiError.message]);
      return { ok: false, message: apiError.message };
    }
  }, []);

  return {
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    updateProfile,
    uploadProfilePhoto,
    authState: useAuthStore((s) => s.authState),
    errors,
    isAuthenticated: useAuthStore((s) => s.isAuthenticated),
    user: useAuthStore((s) => s.user),
  };
}
