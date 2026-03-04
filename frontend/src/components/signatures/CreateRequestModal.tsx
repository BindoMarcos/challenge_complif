'use client';

import { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { signaturesApi } from '@/lib/api/signatures';
import { X, AlertCircle, Info } from 'lucide-react';

interface Props {
    onClose: () => void;
}

export function CreateRequestModal({ onClose }: Props) {
    const qc = useQueryClient();
    const [form, setForm] = useState({
        schemaId: '',
        facultyId: '',
        documentRef: '',
        expiresAt: '',
    });
    const [error, setError] = useState('');

    const { data: schemas = [] } = useQuery({
        queryKey: ['signature-schemas'],
        queryFn: () => signaturesApi.listSchemas(),
    });

    const selectedSchema = schemas.find((s) => s.id === form.schemaId);

    // Solo las facultades que tienen regla definida en el schema seleccionado
    const availableFaculties = selectedSchema?.rules?.map((r) => r.faculty) ?? [];

    const handleSchemaChange = (schemaId: string) => {
        setForm({ ...form, schemaId, facultyId: '' });
        setError('');
    };

    const mutation = useMutation({
        mutationFn: () =>
            signaturesApi.createRequest({
                schemaId: form.schemaId,
                accountId: selectedSchema!.accountId,
                facultyId: form.facultyId,
                documentRef: form.documentRef,
                expiresAt: form.expiresAt || undefined,
            }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['signature-requests'] });
            onClose();
        },
        onError: (e: any) => {
            // Axios wraps the response — extraer el mensaje real del backend
            const msg =
                e?.response?.data?.message ??
                e?.response?.data?.error ??
                e?.message ??
                'Error al crear solicitud';
            setError(Array.isArray(msg) ? msg.join(', ') : msg);
        },
    });

    const isValid =
        form.schemaId &&
        selectedSchema?.accountId &&
        form.facultyId &&
        form.documentRef.trim();

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold text-gray-900">Nueva Solicitud de Firma</h2>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>

                <div className="space-y-4">
                    {/* Esquema */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Esquema <span className="text-red-500">*</span>
                        </label>
                        <select
                            className="input w-full"
                            value={form.schemaId}
                            onChange={(e) => handleSchemaChange(e.target.value)}
                        >
                            <option value="">Seleccionar esquema...</option>
                            {schemas.map((s) => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Facultad — solo las que tienen regla en el schema */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Facultad <span className="text-red-500">*</span>
                        </label>
                        <select
                            className="input w-full"
                            value={form.facultyId}
                            onChange={(e) => setForm({ ...form, facultyId: e.target.value })}
                            disabled={!form.schemaId}
                        >
                            <option value="">
                                {!form.schemaId
                                    ? 'Primero seleccioná un esquema...'
                                    : availableFaculties.length === 0
                                        ? 'Este esquema no tiene reglas configuradas'
                                        : 'Seleccionar facultad...'}
                            </option>
                            {availableFaculties.map((f) => (
                                <option key={f.id} value={f.id}>
                                    {f.description}
                                </option>
                            ))}
                        </select>
                        {form.schemaId && availableFaculties.length === 0 && (
                            <p className="flex items-center gap-1.5 text-xs text-amber-600 mt-1.5">
                                <Info size={12} />
                                Este esquema no tiene reglas. Agregá una regla antes de crear una solicitud.
                            </p>
                        )}
                    </div>

                    {/* Referencia de documento */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Referencia de Documento <span className="text-red-500">*</span>
                        </label>
                        <input
                            className="input w-full"
                            placeholder="ej: transferencia-20250302-001"
                            value={form.documentRef}
                            onChange={(e) => setForm({ ...form, documentRef: e.target.value })}
                        />
                    </div>

                    {/* Fecha de expiración */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Fecha de expiración
                        </label>
                        <input
                            type="datetime-local"
                            className="input w-full"
                            value={form.expiresAt}
                            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                        />
                    </div>

                    {error && (
                        <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-100 px-3 py-2.5 rounded-xl">
                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}
                </div>

                <div className="flex gap-3 mt-6">
                    <button onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
                    <button
                        className="btn-primary flex-1"
                        onClick={() => mutation.mutate()}
                        disabled={!isValid || mutation.isPending}
                    >
                        {mutation.isPending ? 'Creando...' : 'Crear Solicitud'}
                    </button>
                </div>
            </div>
        </div>
    );
}