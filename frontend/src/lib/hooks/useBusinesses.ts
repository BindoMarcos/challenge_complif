import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';
import type { Business, PaginatedResponse } from '@/types';

interface Filters {
    name?: string;
    status?: string;
    country?: string;
    page?: number;
    limit?: number;
}

export function useBusinesses(filters: Filters) {
    return useQuery({
        queryKey: ['businesses', filters],
        queryFn: async () => {
            const { data } = await apiClient.get<PaginatedResponse<Business>>('/businesses', {
                params: filters,
            });
            return data;
        },
        staleTime: 30_000,
    });
}

export function useBusiness(id: string) {
    return useQuery({
        queryKey: ['business', id],
        queryFn: async () => {
            const { data } = await apiClient.get<Business>(`/businesses/${id}`);
            return data;
        },
        enabled: !!id,
    });
}

export function useCreateBusiness() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (formData: FormData) => {
            const { data } = await apiClient.post<Business>('/businesses', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['businesses'] }),
    });
}

export function useUpdateStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, status, notes }: { id: string; status: string; notes?: string }) => {
            const { data } = await apiClient.patch(`/businesses/${id}/status`, { status, notes });
            return data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['businesses'] });
            queryClient.invalidateQueries({ queryKey: ['business', id] });
        },
    });
}