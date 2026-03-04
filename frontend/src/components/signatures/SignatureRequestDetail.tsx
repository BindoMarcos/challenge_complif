'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { signaturesApi } from '@/lib/api/signatures';
import { CheckCircle, Clock, XCircle, User } from 'lucide-react';
import { useState } from 'react';

interface Props { requestId: string; }

const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    expired: 'bg-gray-100 text-gray-600',
    cancelled: 'bg-red-100 text-red-800',
};

const combinationStatusIcon = {
    pending: <Clock size={16} className="text-yellow-500" />,
    fulfilled: <CheckCircle size={16} className="text-green-500" />,
    expired: <XCircle size={16} className="text-gray-400" />,
};

export function SignatureRequestDetail({ requestId }: Props) {
    const qc = useQueryClient();
    const [signerId, setSignerId] = useState('');
    const [groupId, setGroupId] = useState('');

    const { data: request, isLoading } = useQuery({
        queryKey: ['sig-request', requestId],
        queryFn: () => signaturesApi.getRequest(requestId),
    });

    const { data: combinations } = useQuery({
        queryKey: ['sig-combinations', requestId],
        queryFn: () => signaturesApi.getCombinations(requestId),
        enabled: !!requestId,
    });

    const signMutation = useMutation({
        mutationFn: () => signaturesApi.sign(requestId, { signerId, groupId }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['sig-request', requestId] });
            qc.invalidateQueries({ queryKey: ['sig-combinations', requestId] });
            setSignerId('');
            setGroupId('');
        },
    });

    if (isLoading) return <div className="p-4 text-gray-500">Cargando solicitud...</div>;
    if (!request) return <div className="p-4 text-red-500">Solicitud no encontrada</div>;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            Solicitud de Firma
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Facultad:{' '}
                            <span className="font-mono text-purple-700">{request.faculty.code}</span>{' '}
                            — {request.faculty.name}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                            Documento: {request.documentRef}
                        </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[request.status]}`}>
                        {request.status.toUpperCase()}
                    </span>
                </div>
            </div>

            {/* Combinatorias */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-900 mb-4">Combinatorias posibles</h3>
                <div className="space-y-3">
                    {(combinations ?? request.combinations)?.map((combo, i) => (
                        <div
                            key={combo.id}
                            className={`p-4 rounded-lg border ${combo.status === 'fulfilled'
                                    ? 'border-green-300 bg-green-50'
                                    : 'border-gray-200 bg-gray-50'
                                }`}
                        >
                            <div className="flex items-center gap-2 mb-2">
                                {combinationStatusIcon[combo.status]}
                                <span className="text-sm font-semibold text-gray-700">
                                    Combinación {i + 1}
                                </span>
                                {combo.status === 'fulfilled' && (
                                    <span className="text-xs text-green-700 font-medium">✓ Cumplida</span>
                                )}
                            </div>
                            <div className="space-y-1">
                                {combo.requirements.map((req) => (
                                    <div key={req.id} className="flex items-center justify-between text-sm">
                                        <span className="text-gray-700">{req.group.name}</span>
                                        <span className={`font-semibold ${req.fulfilledCount >= req.requiredCount
                                                ? 'text-green-700'
                                                : 'text-orange-600'
                                            }`}>
                                            {req.fulfilledCount} / {req.requiredCount}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Timeline de eventos / firmas */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-900 mb-4">Trazabilidad de Firmas</h3>
                {request.events?.length === 0 ? (
                    <p className="text-sm text-gray-400 italic">Nadie ha firmado aún.</p>
                ) : (
                    <div className="space-y-3">
                        {request.events?.map((event) => (
                            <div key={event.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                    <User size={16} className="text-blue-600" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-900">{event.signerName}</p>
                                    <p className="text-xs text-gray-500">
                                        Grupo: {event.groupName} · {new Date(event.signedAt).toLocaleString('es-AR')}
                                    </p>
                                </div>
                                <CheckCircle size={18} className="text-green-500" />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Registrar firma */}
            {request.status === 'pending' && (
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <h3 className="font-semibold text-gray-900 mb-4">Registrar Firma</h3>
                    <div className="flex gap-3">
                        <input
                            className="input flex-1"
                            placeholder="ID del firmante (UUID)"
                            value={signerId}
                            onChange={(e) => setSignerId(e.target.value)}
                        />
                        <input
                            className="input flex-1"
                            placeholder="ID del grupo (UUID)"
                            value={groupId}
                            onChange={(e) => setGroupId(e.target.value)}
                        />
                        <button
                            className="btn-primary"
                            onClick={() => signMutation.mutate()}
                            disabled={!signerId || !groupId || signMutation.isPending}
                        >
                            Firmar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}