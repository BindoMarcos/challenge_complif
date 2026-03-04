import { CombinationStatus, SignatureRequestStatus } from '@/types/signatures';
import { CheckCircle, Clock, XCircle, Ban, Activity } from 'lucide-react';

const REQUEST_CONFIG: Record<
    SignatureRequestStatus,
    { label: string; className: string; icon: React.ReactNode }
> = {
    pending: {
        label: 'Pendiente',
        className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        icon: <Clock size={13} />,
    },
    in_progress: {
        label: 'En Curso',
        className: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: <Activity size={13} />,
    },
    completed: {
        label: 'Completada',
        className: 'bg-green-100 text-green-800 border-green-200',
        icon: <CheckCircle size={13} />,
    },
    expired: {
        label: 'Expirada',
        className: 'bg-gray-100 text-gray-600 border-gray-200',
        icon: <XCircle size={13} />,
    },
    cancelled: {
        label: 'Cancelada',
        className: 'bg-red-100 text-red-800 border-red-200',
        icon: <Ban size={13} />,
    },
};

const COMBO_CONFIG: Record<
    CombinationStatus,
    { label: string; className: string; icon: React.ReactNode }
> = {
    possible: {
        label: 'Posible',
        className: 'bg-blue-50 text-blue-700',
        icon: <Clock size={13} />,
    },
    pending: {
        label: 'Pendiente',
        className: 'bg-yellow-50 text-yellow-700',
        icon: <Clock size={13} />,
    },
    fulfilled: {
        label: 'Cumplida',
        className: 'bg-green-50 text-green-700',
        icon: <CheckCircle size={13} />,
    },
    expired: {
        label: 'Expirada',
        className: 'bg-gray-50 text-gray-500',
        icon: <XCircle size={13} />,
    },
};

export function RequestStatusBadge({ status }: { status: SignatureRequestStatus }) {
    const cfg = REQUEST_CONFIG[status];
    return (
        <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cfg.className}`}
        >
            {cfg.icon}
            {cfg.label}
        </span>
    );
}

export function CombinationStatusBadge({ status }: { status: CombinationStatus }) {
    const cfg = COMBO_CONFIG[status];
    return (
        <span className={`inline-flex items-center gap-1 text-xs font-medium ${cfg.className}`}>
            {cfg.icon}
            {cfg.label}
        </span>
    );
}