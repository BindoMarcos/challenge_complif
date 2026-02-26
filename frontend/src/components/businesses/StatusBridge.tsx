import type { BusinessStatus } from '@/types';

const STATUS_CONFIG: Record<BusinessStatus, { label: string; color: string }> = {
  pending: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  in_review: { label: 'En Revisión', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  approved: { label: 'Aprobada', color: 'bg-green-100 text-green-800 border-green-200' },
  rejected: { label: 'Rechazada', color: 'bg-red-100 text-red-800 border-red-200' },
};

export function StatusBadge({ status }: { status: BusinessStatus }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color}`}>
      {config.label}
    </span>
  );
}
