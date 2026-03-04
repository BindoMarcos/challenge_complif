import type { Faculty, SignatureSchema, SignatureRequest, Combination } from '@/types/signatures';
import apiClient from './client';

export const signaturesApi = {
    listFaculties: (): Promise<Faculty[]> =>
        apiClient.get('/faculties').then((res) => res.data),

    listSchemas: (accountId?: string): Promise<SignatureSchema[]> =>
        apiClient.get(`/signature-schemas${accountId ? `?accountId=${accountId}` : ''}`).then((res) => res.data),

    createSchema: (data: {
        accountId: string;
        name: string;
        description?: string;
    }): Promise<SignatureSchema> =>
        apiClient.post('/signature-schemas', data),

    getSchema: (id: string): Promise<SignatureSchema> =>
        apiClient.get(`/signature-schemas/${id}`).then((res) => res.data),

    addGroup: (
        schemaId: string,
        data: { name: string; description?: string }
    ) => apiClient.post(`/signature-schemas/${schemaId}/groups`, data),

    createRule: (
        schemaId: string,
        data: {
            facultyId: string;
            description?: string;
            options: { requirements: { groupId: string; requiredCount: number }[] }[];
        }
    ) => apiClient.post(`/signature-schemas/${schemaId}/rules`, data),

    createRequest: (data: {
        schemaId: string;
        accountId: string;
        facultyId: string;
        documentRef: string;
        expiresAt?: string;
    }): Promise<SignatureRequest> =>
        apiClient.post('/signature-requests', data),

    listRequests: (params?: { accountId?: string; status?: string; page?: number; limit?: number }) => {
        const q = new URLSearchParams();
        if (params?.accountId) q.set('accountId', params.accountId);
        if (params?.status) q.set('status', params.status);
        if (params?.page) q.set('page', String(params.page));
        if (params?.limit) q.set('limit', String(params.limit));
        const qs = q.toString();
        return apiClient.get(`/signature-requests${qs ? `?${qs}` : ''}`).then((res) => res.data) as Promise<{
            items: SignatureRequest[];
            total: number;
            page: number;
            totalPages: number;
        }>;
    },

    getRequest: (id: string): Promise<SignatureRequest> =>
        apiClient.get(`/signature-requests/${id}`).then((res) => res.data),

    sign: (requestId: string, data: { signerId: string; groupId: string }) =>
        apiClient.post(`/signature-requests/${requestId}/sign`, data),

    getCombinations: (requestId: string): Promise<Combination[]> =>
        apiClient.get(`/signature-requests/${requestId}/combinations`).then((res) => res.data),
};