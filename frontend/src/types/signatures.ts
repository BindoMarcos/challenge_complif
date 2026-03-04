export interface Faculty {
    id: string;
    code: string;
    name: string;
    description?: string;
    isActive: boolean;
}

export interface Signer {
    id: string;
    userId: string;
    userName: string;
    groupId: string;
}

export interface Group {
    id: string;
    name: string;
    description?: string;
    signers: Signer[];
}

export interface RuleOptionRequirement {
    id: string;
    group: Group;
    requiredCount: number;
}

export interface RuleOption {
    id: string;
    requirements: RuleOptionRequirement[];
}

export interface Rule {
    id: string;
    faculty: Faculty;
    description?: string;
    options: RuleOption[];
}

export interface SignatureSchema {
    id: string;
    accountId: string;
    name: string;
    description?: string;
    groups: Group[];
    rules: Rule[];
    createdAt: string;
}

export type CombinationStatus = 'possible' | 'pending' | 'fulfilled' | 'expired';
export type SignatureRequestStatus = 'pending' | 'in_progress' | 'completed' | 'expired' | 'cancelled';

export interface CombinationRequirement {
    id: string;
    group: Group;
    requiredCount: number;
    fulfilledCount: number;
}

export interface Combination {
    id: string;
    status: CombinationStatus;
    requirements: CombinationRequirement[];
}

export interface SignatureEvent {
    id: string;
    signerId: string;
    signerName: string;
    groupId: string;
    groupName: string;
    signedAt: string;
}

export interface SignatureRequest {
    id: string;
    account: { id: string };
    faculty: Faculty;
    schema: SignatureSchema;
    documentRef: string;
    status: SignatureRequestStatus;
    combinations: Combination[];
    events: SignatureEvent[];
    createdAt: string;
    expiresAt?: string;
}