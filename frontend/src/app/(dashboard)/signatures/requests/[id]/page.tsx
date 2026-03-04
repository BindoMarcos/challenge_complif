'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { signaturesApi } from '@/lib/api/signatures';
import { RequestStatusBadge, CombinationStatusBadge } from '@/components/signatures/StatusBadge';
import { FacultyBadge } from '@/components/signatures/FacultyBadge';
import { ChevronLeft, User, CheckCircle, Clock } from 'lucide-react';
import { useState } from 'react';

export default function SignatureRequestDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const qc = useQueryClient();
    const [signerId, setSignerId] = useState('');
    const [groupId, setGroupId] = useState('');
    const [signError, setSignError] = useState('');

    const { data: request, isLoading } = useQuery({
        queryKey: ['sig-request', id],
        queryFn: () => signaturesApi.getRequest(id),
        enabled: !!id,
        refetchInterval: (query) => {
            const status = query.state.data?.status;
            return status === 'pending' || status === 'in_progress' ? 5000 : false;
        },
    });

    const { data: combinations } = useQuery({
        queryKey: ['sig-combinations', id],
        queryFn: () => signaturesApi.getCombinations(id),
        enabled: !!id,
        refetchInterval: (query) => {
            const status = request?.status;
            return status === 'pending' || status === 'in_progress' ? 5000 : false;
        },
    });

    const signMutation = useMutation({
        mutationFn: () => signaturesApi.sign(id, { signerId, groupId }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['sig-request', id] });
            qc.invalidateQueries({ queryKey: ['sig-combinations', id] });
            setSignerId('');
            setGroupId('');
            setSignError('');
        },
        onError: (e: any) => setSignError(e?.response?.data?.message ?? e?.message ?? 'Error al registrar firma'),
    });

    if (!id || isLoading) {
        return (
            <div className="p-6 max-w-4xl mx-auto space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-gray-100 rounded-xl animate-pulse" />
                ))}
            </div>
        );
    }

    if (!request) {
        return (
            <div className="p-6 text-center">
                <p className="text-red-500 font-medium">Solicitud no encontrada</p>
                <button onClick={() => router.back()} className="btn-secondary mt-4">
                    Volver
                </button>
            </div>
        );
    }

    const allCombinations = combinations ?? request.combinations ?? [];
    const canSign = request.status === 'pending' || request.status === 'in_progress';
    const schemaGroups = request.schema?.groups ?? [];

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <button
                onClick={() => router.back()}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
            >
                <ChevronLeft size={16} /> Volver a Solicitudes
            </button>

            {/* Header */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-xl font-bold text-gray-900">Solicitud de Firma</h1>
                            <RequestStatusBadge status={request.status} />
                        </div>
                        <FacultyBadge code={request.faculty?.code ?? ''} name={request.faculty?.name ?? request.faculty?.code ?? ''} />
                        <p className="text-xs text-gray-400 mt-2 font-mono">
                            Documento: {request.documentRef}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                            ID: <span className="font-mono">{request.id}</span>
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                            Creada: {new Date(request.createdAt).toLocaleString('es-AR')}
                        </p>
                        {request.expiresAt && (
                            <p className="text-xs text-orange-500 mt-1 flex items-center gap-1">
                                <Clock size={11} />
                                Expira: {new Date(request.expiresAt).toLocaleString('es-AR')}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Combinatorias */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                    <h2 className="font-semibold text-gray-900 mb-1">Combinatorias posibles</h2>
                    <p className="text-xs text-gray-400 mb-4">Basta con que se cumpla UNA de las siguientes opciones</p>

                    {allCombinations.length === 0 ? (
                        <p className="text-sm text-gray-400 italic text-center py-6">Sin combinatorias registradas</p>
                    ) : (
                        <div className="space-y-3">
                            {allCombinations.map((combo, i) => (
                                <div
                                    key={combo.id}
                                    className={`p-4 rounded-xl border transition-colors ${combo.status === 'fulfilled'
                                            ? 'border-green-200 bg-green-50'
                                            : 'border-gray-100 bg-gray-50'
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-semibold text-gray-700">Opción {i + 1}</span>
                                        <CombinationStatusBadge status={combo.status} />
                                    </div>
                                    <div className="space-y-1.5">
                                        {combo.requirements.map((req) => {
                                            const done = req.fulfilledCount >= req.requiredCount;
                                            return (
                                                <div key={req.id} className="flex items-center justify-between text-sm">
                                                    <span className="text-gray-600">{req.group?.name ?? req.group?.id}</span>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex gap-0.5">
                                                            {Array.from({ length: req.requiredCount }).map((_, j) => (
                                                                <div
                                                                    key={j}
                                                                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${j < req.fulfilledCount
                                                                            ? 'border-green-500 bg-green-500'
                                                                            : 'border-gray-300'
                                                                        }`}
                                                                >
                                                                    {j < req.fulfilledCount && (
                                                                        <CheckCircle size={10} className="text-white" />
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <span className={`text-xs font-semibold ${done ? 'text-green-700' : 'text-orange-600'}`}>
                                                            {req.fulfilledCount}/{req.requiredCount}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Timeline de firmas */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                    <h2 className="font-semibold text-gray-900 mb-4">Trazabilidad de Firmas</h2>
                    {!request.events || request.events.length === 0 ? (
                        <div className="text-center py-8">
                            <User size={32} className="text-gray-200 mx-auto mb-2" />
                            <p className="text-sm text-gray-400">Nadie ha firmado aún</p>
                        </div>
                    ) : (
                        <div className="relative">
                            <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-100" />
                            <div className="space-y-4">
                                {request.events.map((event) => (
                                    <div key={event.id} className="flex items-start gap-3 relative">
                                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0 relative z-10">
                                            <User size={16} className="text-green-600" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-900">{event.signerName}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">{event.groupName}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">
                                                {new Date(event.signedAt).toLocaleString('es-AR')}
                                            </p>
                                        </div>
                                        <CheckCircle size={18} className="text-green-500 shrink-0 mt-1" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Registrar firma — activo para pending e in_progress */}
            {canSign && (
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                    <h2 className="font-semibold text-gray-900 mb-4">Registrar Firma</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                ID del Firmante (UUID)
                            </label>
                            <input
                                className="input w-full"
                                placeholder="UUID del firmante"
                                value={signerId}
                                onChange={(e) => setSignerId(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                Grupo
                            </label>
                            {schemaGroups.length > 0 ? (
                                <select
                                    className="input w-full"
                                    value={groupId}
                                    onChange={(e) => setGroupId(e.target.value)}
                                >
                                    <option value="">Seleccionar grupo...</option>
                                    {schemaGroups.map((g) => (
                                        <option key={g.id} value={g.id}>{g.name}</option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    className="input w-full"
                                    placeholder="UUID del grupo"
                                    value={groupId}
                                    onChange={(e) => setGroupId(e.target.value)}
                                />
                            )}
                        </div>
                    </div>

                    {signError && (
                        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-3">{signError}</p>
                    )}

                    <button
                        className="btn-primary"
                        onClick={() => signMutation.mutate()}
                        disabled={!signerId || !groupId || signMutation.isPending}
                    >
                        {signMutation.isPending ? 'Firmando...' : 'Registrar Firma'}
                    </button>
                </div>
            )}
        </div>
    );
}