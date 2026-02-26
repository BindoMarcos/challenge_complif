import apiClient from './client';
import type { Document } from '@/types';

export async function uploadDocument(businessId: string, file: File, type: string): Promise<Document> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);
  const { data } = await apiClient.post<Document>(`/businesses/${businessId}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function fetchDocuments(businessId: string): Promise<Document[]> {
  const { data } = await apiClient.get<Document[]>(`/businesses/${businessId}/documents`);
  return data;
}

export async function getPresignedUrl(documentId: string): Promise<string> {
  const { data } = await apiClient.get<{ url: string }>(`/documents/${documentId}/presigned-url`);
  return data.url;
}

export async function deleteDocument(documentId: string): Promise<void> {
  await apiClient.delete(`/documents/${documentId}`);
}
