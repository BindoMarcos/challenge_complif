import axios from 'axios';

const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
    timeout: 15_000,
    withCredentials: true, // Enviar cookies (refresh token) automáticamente
});

// Inyectar access token desde cookie en cada request
apiClient.interceptors.request.use((config) => {
    const cookie = document.cookie
        .split('; ')
        .find(row => row.startsWith('access_token='));
    const token = cookie?.split('=')[1];
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Manejo de errores global
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const { data } = await axios.post(
                    `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
                    {},
                    { withCredentials: true },
                );
                document.cookie = `access_token=${data.accessToken}; path=/; max-age=900; SameSite=Strict`;
                originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
                return apiClient(originalRequest);
            } catch {
                document.cookie = 'access_token=; path=/; max-age=0';
                window.location.href = '/login';
            }
        }

        return Promise.reject(error);
    },
);

export default apiClient;
