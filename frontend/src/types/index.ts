export type BusinessStatus = 'pending' | 'in_review' | 'approved' | 'rejected';
export type BusinessIndustry = 'construction' | 'security' | 'exchange_house' | 'casino' | 'technology' | 'finance' | 'retail' | 'other';

export interface Business {
    id: string;
    name: string;
    taxId: string;
    taxIdType: string;
    country: string;
    industry: BusinessIndustry;
    status: BusinessStatus;
    riskScore: number;
    riskDetails: RiskDetails;
    createdAt: string;
    updatedAt: string;
    documents: Document[];
    statusHistory: StatusHistory[];
}

export interface RiskDetails {
    country: { risk: 'high' | 'low'; points: number; reason?: string };
    industry: { risk: 'high' | 'low'; points: number; reason?: string };
    documentation: { uploaded: string[]; missing: string[]; points: number };
    total: number;
    requiresManualReview: boolean;
}

export interface Document {
    id: string;
    type: string;
    filename: string;
    mimeType: string;
    sizeBytes: number;
    uploadedAt: string;
}

export interface StatusHistory {
    id: string;
    fromStatus: BusinessStatus | null;
    toStatus: BusinessStatus;
    changedBy: { name: string; email: string };
    notes: string;
    changedAt: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
}
