'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { signaturesApi } from '@/lib/api/signatures';
import { CreateRequestModal } from '@/components/signatures/CreateRequestModal';
import { AddGroupModal } from '@/components/signatures/AddGroupModal';
import { CreateRuleModal } from '@/components/signatures/CreateRuleModal';
import { FacultyBadge } from '@/components/signatures/FacultyBadge';
import {
    Plus, FileSignature, Layers, ChevronRight, Users, Shield,
    User, X, ChevronDown, ChevronUp, Building2
} from 'lucide-react';
import { findAllSimple } from '@/lib/api/businesses';

// ─── Mini modal inline para crear esquema ───────────────────────────────────
function CreateSchemaPanel({ onCreated }: { onCreated: (id: string) => void }) {
    const qc = useQueryClient();
    const [form, setForm] = useState({ accountId: '', name: '', description: '' });
    const [error, setError] = useState('');

    const { data: businesses = [] } = useQuery({
        queryKey: ['businesses-simple'],
        queryFn: findAllSimple,
    });

    const mutation = useMutation({
        mutationFn: () => signaturesApi.createSchema(form),
        onSuccess: (data: any) => {
            qc.invalidateQueries({ queryKey: ['signature-schemas'] });
            onCreated(data?.id ?? '');
            setForm({ accountId: '', name: '', description: '' });
            setError('');
        },
        onError: (e: any) => setError(e?.response?.data?.message ?? e?.message ?? 'Error al crear esquema'),
    });

    const isValid = form.accountId.trim() && form.name.trim();

    return (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-6">
            <h3 className="text-sm font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <Layers size={16} className="text-blue-600" /> Nuevo esquema de firmantes
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Empresa / Cuenta <span className="text-red-500">*</span>
                    </label>
                    <select
                        className="input w-full"
                        value={form.accountId}
                        onChange={(e) => setForm({ ...form, accountId: e.target.value })}
                    >
                        <option value="">Seleccionar empresa...</option>
                        {businesses.map((b) => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Nombre del esquema <span className="text-red-500">*</span>
                    </label>
                    <input
                        className="input w-full"
                        placeholder="ej: Esquema Principal"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                </div>
            </div>
            <div className="mb-3">
                <label className="block text-xs font-medium text-gray-700 mb-1">Descripción</label>
                <input
                    className="input w-full"
                    placeholder="Descripción opcional"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
            </div>
            {error && (
                <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-3">{error}</p>
            )}
            <div className="flex gap-2 justify-end">
                <button
                    className="btn-primary text-sm flex items-center gap-2"
                    onClick={() => mutation.mutate()}
                    disabled={!isValid || mutation.isPending}
                >
                    {mutation.isPending ? 'Creando...' : <><Plus size={14} /> Crear Esquema</>}
                </button>
            </div>
        </div>
    );
}

// ─── Tarjeta expandible de esquema ──────────────────────────────────────────
function SchemaCard({ schema }: { schema: any }) {
    const [expanded, setExpanded] = useState(false);
    const [showAddGroup, setShowAddGroup] = useState(false);
    const [showCreateRule, setShowCreateRule] = useState(false);

    // Refetch cuando se cierra un modal para actualizar datos
    const { data: fullSchema, refetch } = useQuery({
        queryKey: ['signature-schema', schema.id],
        queryFn: () => signaturesApi.getSchema(schema.id),
        enabled: expanded,
    });

    const groups = fullSchema?.groups ?? schema.groups ?? [];
    const rules = fullSchema?.rules ?? schema.rules ?? [];

    return (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden transition-shadow hover:shadow-sm">
            {/* Header clickeable */}
            <button
                className="w-full flex items-center justify-between p-4 text-left group"
                onClick={() => setExpanded((v) => !v)}
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                        <Layers size={20} className="text-blue-600" />
                    </div>
                    <div>
                        <p className="font-semibold text-gray-900">{schema.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
                            <Building2 size={11} />
                            Cuenta: {schema.accountId?.slice(0, 8)}…
                            <span className="flex items-center gap-1">
                                <Users size={11} /> {groups.length} grupos
                            </span>
                            <span className="flex items-center gap-1">
                                <Shield size={11} /> {rules.length} reglas
                            </span>
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Link
                        href={`/signatures/schemas/${schema.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                        Ver detalle
                    </Link>
                    {expanded
                        ? <ChevronUp size={18} className="text-gray-400" />
                        : <ChevronDown size={18} className="text-gray-400" />
                    }
                </div>
            </button>

            {/* Contenido expandido */}
            {expanded && (
                <div className="border-t border-gray-100 p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Grupos */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                                    <Users size={13} className="text-blue-500" /> Grupos
                                </h4>
                                <button
                                    onClick={() => setShowAddGroup(true)}
                                    className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                >
                                    <Plus size={12} /> Agregar
                                </button>
                            </div>
                            {groups.length === 0 ? (
                                <p className="text-xs text-gray-400 italic py-3 text-center">Sin grupos — agregá el primero</p>
                            ) : (
                                <div className="space-y-1.5">
                                    {groups.map((g: any) => (
                                        <div key={g.id} className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-xl">
                                            <span className="text-sm font-medium text-gray-800">{g.name}</span>
                                            <span className="text-xs text-gray-400 flex items-center gap-1">
                                                <User size={11} /> {g.signers?.length ?? 0}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Reglas */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                                    <Shield size={13} className="text-purple-500" /> Reglas de Firma
                                </h4>
                                <button
                                    onClick={() => setShowCreateRule(true)}
                                    disabled={groups.length === 0}
                                    title={groups.length === 0 ? 'Primero agregá grupos' : undefined}
                                    className="text-xs text-purple-600 hover:text-purple-700 flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <Plus size={12} /> Crear regla
                                </button>
                            </div>
                            {rules.length === 0 ? (
                                <p className="text-xs text-gray-400 italic py-3 text-center">Sin reglas — {groups.length === 0 ? 'primero agregá grupos' : 'creá la primera regla'}</p>
                            ) : (
                                <div className="space-y-2">
                                    {rules.map((rule: any) => (
                                        <div key={rule.id} className="border border-gray-100 rounded-xl p-3">
                                            <div className="mb-2">
                                                <FacultyBadge code={rule.faculty.code} name={rule.faculty.name} />
                                            </div>
                                            <div className="space-y-1">
                                                {rule.options.map((opt: any, i: number) => (
                                                    <div key={opt.id} className="text-xs text-gray-600">
                                                        <span className="text-gray-400 font-medium">{i === 0 ? 'Opción 1:' : `ó Op. ${i + 1}:`}</span>{' '}
                                                        {opt.requirements.map((req: any, j: number) => (
                                                            <span key={req.id}>
                                                                {j > 0 && <span className="text-gray-400"> + </span>}
                                                                <span className="font-semibold text-gray-800">{req.requiredCount}</span> de{' '}
                                                                <span className="text-blue-700 font-medium">{req.group?.name}</span>
                                                            </span>
                                                        ))}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {showAddGroup && (
                <AddGroupModal
                    schemaId={schema.id}
                    onClose={() => { setShowAddGroup(false); refetch(); }}
                />
            )}
            {showCreateRule && (
                <CreateRuleModal
                    schemaId={schema.id}
                    groups={groups}
                    onClose={() => { setShowCreateRule(false); refetch(); }}
                />
            )}
        </div>
    );
}

// ─── Página principal ────────────────────────────────────────────────────────
export default function SignaturesPage() {
    const [showCreateSchema, setShowCreateSchema] = useState(false);
    const [showCreateRequest, setShowCreateRequest] = useState(false);
    const qc = useQueryClient();

    const { data: schemas = [], isLoading: schemasLoading } = useQuery({
        queryKey: ['signature-schemas'],
        queryFn: () => signaturesApi.listSchemas(),
    });

    return (
        <div className="p-6 max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex items-start justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Módulo de Firmas</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Gestioná esquemas de firmantes, grupos, reglas y solicitudes de firma
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowCreateRequest(true)}
                        className="btn-secondary flex items-center gap-2"
                    >
                        <FileSignature size={16} /> Nueva Solicitud
                    </button>
                    <button
                        onClick={() => setShowCreateSchema((v) => !v)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${showCreateSchema
                                ? 'bg-blue-100 text-blue-700 border border-blue-200'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                    >
                        {showCreateSchema ? <X size={16} /> : <Plus size={16} />}
                        {showCreateSchema ? 'Cancelar' : 'Nuevo Esquema'}
                    </button>
                </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl">
                    <Layers size={22} className="text-blue-600 mb-2" />
                    <p className="text-sm font-semibold text-blue-900">Esquemas</p>
                    <p className="text-2xl font-bold text-blue-700 mt-1">{schemas.length}</p>
                </div>
                <Link
                    href="/signatures/requests"
                    className="p-4 bg-purple-50 border border-purple-100 rounded-2xl hover:bg-purple-100 transition-colors group"
                >
                    <FileSignature size={22} className="text-purple-600 mb-2" />
                    <p className="text-sm font-semibold text-purple-900">Solicitudes</p>
                    <p className="text-xs text-purple-600 mt-1 flex items-center gap-1">
                        Ver todas <ChevronRight size={12} />
                    </p>
                </Link>
                <div className="p-4 bg-green-50 border border-green-100 rounded-2xl">
                    <Shield size={22} className="text-green-600 mb-2" />
                    <p className="text-sm font-semibold text-green-900">Facultades</p>
                    <p className="text-xs text-green-600 mt-1">Estándar del sistema</p>
                </div>
            </div>

            {/* Panel de creación inline */}
            {showCreateSchema && (
                <CreateSchemaPanel
                    onCreated={(id) => {
                        setShowCreateSchema(false);
                        qc.invalidateQueries({ queryKey: ['signature-schemas'] });
                    }}
                />
            )}

            {/* Lista de esquemas */}
            <div>
                <h2 className="text-base font-semibold text-gray-900 mb-4">Esquemas de Firmantes</h2>

                {schemasLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : schemas.length === 0 ? (
                    <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                        <Layers size={40} className="text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-medium">No hay esquemas creados aún</p>
                        <p className="text-sm text-gray-400 mt-1">
                            Creá un esquema para configurar grupos y reglas de firma
                        </p>
                        <button
                            onClick={() => setShowCreateSchema(true)}
                            className="btn-primary mt-4 inline-flex items-center gap-2"
                        >
                            <Plus size={16} /> Crear primer esquema
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {schemas.map((schema) => (
                            <SchemaCard key={schema.id} schema={schema} />
                        ))}
                    </div>
                )}
            </div>

            {showCreateRequest && (
                <CreateRequestModal onClose={() => setShowCreateRequest(false)} />
            )}
        </div>
    );
}