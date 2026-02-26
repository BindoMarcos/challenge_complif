import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/auth.store';
import apiClient from '../api/client';

export function useAuth() {
    const { user, accessToken, isLoading, setAuth, clearAuth, setLoading, isAdmin } = useAuthStore();
    const router = useRouter();

    // Al montar, verificar si hay sesión válida (el token puede haber expirado)
    useEffect(() => {
        const cookie = document.cookie
            .split('; ')
            .find(row => row.startsWith('access_token='));
        const token = cookie?.split('=')[1];

        if (!token) {
            setLoading(false);
            return;
        }

        // Verificar token con /auth/me
        apiClient.get('/auth/me', {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(({ data }) => setAuth(data, token))
            .catch(() => {
                // Token inválido o expirado — intentar refresh
                apiClient.post('/auth/refresh')
                    .then(({ data }) => setAuth(data.user, data.accessToken))
                    .catch(() => {
                        clearAuth();
                        router.push('/login');
                    });
            });
    }, []);

    const login = async (email: string, password: string) => {
        const { data } = await apiClient.post('/auth/login', { email, password });
        setAuth(data.user, data.accessToken);
        return data;
    };

    const logout = async () => {
        try {
            await apiClient.post('/auth/logout');
        } finally {
            clearAuth();
            router.push('/login');
        }
    };

    return { user, accessToken, isLoading, isAdmin, login, logout };
}
