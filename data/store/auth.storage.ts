import { create} from 'zustand';
import { User } from '@/contracts/models/user.interface';

type AuthDataState = 'processing' | 'authenticated' | 'error' | 'unauthorized';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    token: string;
    authState: AuthDataState;
    /** true cuando ya se leyó la sesión guardada al abrir la app. */
    hydrated: boolean;
    setHydrated: () => void;
    setAuthState: (state: AuthDataState) => void;
    setUser: (user: User) => void;
    setToken: (token: string) => void;
    clearUser: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    token: '',
    authState: 'unauthorized',
    hydrated: false,
    setHydrated: () => set({ hydrated: true }),
    setAuthState(state: AuthDataState) { set({ authState: state }) },
    setUser: (user: User) => { set({ user, isAuthenticated: true }) },
    setToken: (token: string) => set({ token }),
    clearUser: () => set({ user: null, isAuthenticated: false }),
}));