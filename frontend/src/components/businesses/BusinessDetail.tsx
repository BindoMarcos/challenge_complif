'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useBusiness, useUpdateStatus } from '@/lib/hooks/useBusinesses';
import { useAuth } from '@/lib/hooks/useAuth';
import { StatusBadge } from './StatusBridge';
import { RiskScoreCard } from './RiskScoredCard';
import { StatusTimeline } from './StatusTimeline';
import { DocumentUpload } from './DocumentUpload';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

const TRANSITIONS: Record<string, string[]> = {
  pending: ['in_review'],
  in_review: ['approved', 'rejected'],
  approved: [],
  rejected: ['pending'],
};

const STATUS_ACTION_LABELS: Record<string, string> = {
  in_review: 'Enviar a Revisión',
  approved: 'Aprobar',
  rejected: 'Rechazar',
  pending: 'Volver a Pendiente',
};

export function BusinessDetail({ id }: { id: string }) {
  const router = useRouter();
  const { isAdmin } = useAuth();
  const { data: business, isLoading, error } = useBusiness(id);
  const updateStatus = useUpdateStatus();
  const [notes, setNotes] = useState('');
  const [showNotesFor, setShowNotesFor] = useState<string | null>(null);

  if (isLoading) return <LoadingSpinner className="py-20" />;
  if (error || !business) return <div className="p-6 text-red-500">Error al cargar la empresa</div>;

  const allowedTransitions = TRANSITIONS[business.status] || [];

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === 'rejected' && !notes.trim()) {
      alert('Debe ingresar un motivo para rechazar');
      return;
    }
    try {
      await updateStatus.mutateAsync({ id, status: newStatus, notes: notes.trim() || undefined });
      setNotes('');
      setShowNotesFor(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al cambiar estado');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Back + Title */}
      <div className="flex items-center gap-4">
        <button onClick={() => router.push('/businesses')} className="text-sm text-gray-500 hover:text-gray-700">
          ← Volver
        </button>
      </div>

      {/* Header card */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{business.name}</h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
              <span>{business.taxIdType}: {business.taxId}</span>
              <span>·</span>
              <span>País: {business.country}</span>
              <span>·</span>
              <span className="capitalize">Industria: {business.industry.replace('_', ' ')}</span>
            </div>
          </div>
          <StatusBadge status={business.status} />
        </div>

        {/* Status actions */}
        {isAdmin() && allowedTransitions.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-3">Acciones de estado:</p>
            <div className="flex flex-wrap gap-2">
              {allowedTransitions.map((target) => (
                <div key={target} className="flex flex-col gap-2">
                  {showNotesFor === target ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Notas (opcional para aprobación)"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => handleStatusChange(target)}
                        disabled={updateStatus.isPending}
                        className={`px-3 py-1.5 text-sm font-medium rounded-lg text-white ${
                          target === 'rejected' ? 'bg-red-600 hover:bg-red-700' :
                          target === 'approved' ? 'bg-green-600 hover:bg-green-700' :
                          'bg-blue-600 hover:bg-blue-700'
                        } disabled:opacity-50`}
                      >
                        Confirmar
                      </button>
                      <button
                        onClick={() => { setShowNotesFor(null); setNotes(''); }}
                        className="text-sm text-gray-500 hover:text-gray-700"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowNotesFor(target)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                        target === 'rejected' ? 'border-red-300 text-red-700 hover:bg-red-50' :
                        target === 'approved' ? 'border-green-300 text-green-700 hover:bg-green-50' :
                        'border-blue-300 text-blue-700 hover:bg-blue-50'
                      }`}
                    >
                      {STATUS_ACTION_LABELS[target]}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Two-column layout: Risk + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <RiskScoreCard score={business.riskScore} details={business.riskDetails} />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Historial de estados</h3>
          {business.statusHistory?.length ? (
            <StatusTimeline history={business.statusHistory} />
          ) : (
            <p className="text-sm text-gray-500 italic">Sin historial</p>
          )}
        </div>
      </div>

      {/* Documents */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <DocumentUpload businessId={id} documents={business.documents || []} />
      </div>
    </div>
  );
}
