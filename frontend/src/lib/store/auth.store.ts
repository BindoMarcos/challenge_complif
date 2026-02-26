import { create } from 'zustand';

interface User {
    id: string;
    email: string;
    name: string;
    role: 'admin' | 'viewer';
}

interface AuthState {
    user: User | null;
    accessToken: string | null;
    isLoading: boolean;

    // Actions
    setAuth: (user: User, token: string) => void;
    clearAuth: () => void;
    setLoading: (loading: boolean) => void;
    isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    accessToken: null,
    isLoading: true, // true al inicio hasta que se verifique la sesión

    setAuth: (user, accessToken) => {
        // Guardar token en cookie (accesible para middleware de Next.js)
        document.cookie = `access_token=${accessToken}; path=/; max-age=900; SameSite=Strict`;
        set({ user, accessToken, isLoading: false });
    },

    clearAuth: () => {
        document.cookie = 'access_token=; path=/; max-age=0';
        set({ user: null, accessToken: null, isLoading: false });
    },

    setLoading: (isLoading) => set({ isLoading }),

    isAdmin: () => get().user?.role === 'admin',
}));
