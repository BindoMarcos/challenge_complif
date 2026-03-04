'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { CreateRequestModal } from '@/components/signatures/CreateRequestModal';
import { RequestStatusBadge } from '@/components/signatures/StatusBadge';
import { FacultyBadge } from '@/components/signatures/FacultyBadge';
import { Plus, FileSignature, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { signaturesApi } from '@/lib/api/signatures';
import type { SignatureRequestStatus } from '@/types/signatures';

const STATUS_OPTIONS = [
    { value: '', label: 'Todos' },
    { value: 'pending', label: 'Pendiente' },
    { value: 'in_progress', label: 'En Curso' },
    { value: 'completed', label: 'Completada' },
    { value: 'expired', label: 'Expirada' },
    { value: 'cancelled', label: 'Cancelada' },
];

export default function SignatureRequestsPage() {
    const router = useRouter();
    const [showCreate, setShowCreate] = useState(false);
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['signature-requests', statusFilter, page],
        queryFn: () =>
            signaturesApi.listRequests({
                status: statusFilter || undefined,
                page,
                limit: 15,
            }),
        retry: 1,
    });

    const requests = data?.items ?? [];
    const totalPages = data?.totalPages ?? 1;

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <button
                onClick={() => router.back()}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
            >
                <ChevronLeft size={16} /> Volver
            </button>

            <div className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Solicitudes de Firma</h1>
                    <p className="text-sm text-gray-600 mt-1">Gestioná y rastreá el estado de las solicitudes</p>
                </div>
                <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
                    <Plus size={16} /> Nueva Solicitud
                </button>
            </div>

            {/* Filtros */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4 flex flex-wrap gap-2 items-center">
                <Search size={16} className="text-gray-400 shrink-0" />
                <span className="text-sm text-gray-600 font-medium">Estado:</span>
                {STATUS_OPTIONS.map((opt) => (
                    <button
                        key={opt.value}
                        onClick={() => { setStatusFilter(opt.value); setPage(1); }}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${statusFilter === opt.value
                                ? 'bg-gray-900 text-white border-gray-900'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                            }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>

            {/* Lista */}
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                {isLoading ? (
                    <div className="divide-y divide-gray-100">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="p-4 animate-pulse">
                                <div className="h-4 bg-gray-100 rounded w-1/3 mb-2" />
                                <div className="h-3 bg-gray-100 rounded w-1/4" />
                            </div>
                        ))}
                    </div>
                ) : isError ? (
                    <div className="text-center py-16">
                        <FileSignature size={40} className="text-red-200 mx-auto mb-3" />
                        <p className="text-gray-700 font-medium">No se pudo cargar las solicitudes</p>
                        <p className="text-sm text-gray-400 mt-1 mb-4">El endpoint puede no estar disponible aún</p>
                        <button onClick={() => refetch()} className="btn-secondary text-sm">Reintentar</button>
                    </div>
                ) : requests.length === 0 ? (
                    <div className="text-center py-16">
                        <FileSignature size={40} className="text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-medium">No hay solicitudes</p>
                        <p className="text-sm text-gray-400 mt-1">
                            {statusFilter ? 'Probá cambiar el filtro' : 'Creá una nueva solicitud con el botón de arriba'}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {requests.map((req) => (
                            <Link
                                key={req.id}
                                href={`/signatures/requests/${req.id}`}
                                className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <FacultyBadge code={req.faculty?.code ?? ''} name={req.faculty?.name ?? ''} />
                                        <RequestStatusBadge status={req.status as SignatureRequestStatus} />
                                    </div>
                                    <p className="text-sm font-medium text-gray-800 truncate">{req.documentRef}</p>
                                    <p className="text-xs text-gray-400 mt-0.5">
                                        {req.schema?.name && <span className="mr-2">Esquema: {req.schema.name}</span>}
                                        {new Date(req.createdAt).toLocaleString('es-AR')}
                                    </p>
                                </div>
                                <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-500 transition-colors shrink-0 ml-4" />
                            </Link>
                        ))}
                    </div>
                )}

                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                        <span className="text-xs text-gray-500">
                            Página {page} de {totalPages} · {data?.total} solicitudes
                        </span>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="btn-secondary py-1 px-3 text-xs disabled:opacity-40"
                            >
                                Anterior
                            </button>
                            <button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="btn-secondary py-1 px-3 text-xs disabled:opacity-40"
                            >
                                Siguiente
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {showCreate && <CreateRequestModal onClose={() => { setShowCreate(false); refetch(); }} />}
        </div>
    );
}