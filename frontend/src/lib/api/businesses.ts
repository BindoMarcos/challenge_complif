import apiClient from './client';
import type { Business, PaginatedResponse } from '@/types';

interface CreateBusinessPayload {
  name: string;
  taxId: string;
  taxIdType: string;
  country: string;
  industry: string;
}

export async function fetchBusinesses(params: Record<string, any>): Promise<PaginatedResponse<Business>> {
  const { data } = await apiClient.get<PaginatedResponse<Business>>('/businesses', { params });
  return data;
}

export async function fetchBusiness(id: string): Promise<Business> {
  const { data } = await apiClient.get<Business>(`/businesses/${id}`);
  return data;
}

export async function findAllSimple(): Promise<{ id: string; name: string }[]> {
  const { data } = await apiClient.get<{ id: string; name: string }[]>('/businesses/simple');
  return data;
}

export async function createBusiness(payload: CreateBusinessPayload): Promise<Business> {
  const { data } = await apiClient.post<Business>('/businesses', payload);
  return data;
}

export async function updateBusinessStatus(id: string, status: string, notes?: string): Promise<Business> {
  const { data } = await apiClient.patch<Business>(`/businesses/${id}/status`, { status, notes });
  return data;
}

export async function fetchRiskDetails(id: string) {
  const { data } = await apiClient.get(`/businesses/${id}/risk`);
  return data;
}
