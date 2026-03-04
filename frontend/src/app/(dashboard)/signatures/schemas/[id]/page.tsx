'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { signaturesApi } from '@/lib/api/signatures';
import { AddGroupModal } from '@/components/signatures/AddGroupModal';
import { CreateRuleModal } from '@/components/signatures/CreateRuleModal';
import { FacultyBadge } from '@/components/signatures/FacultyBadge';
import { ChevronLeft, Plus, Users, Shield, User } from 'lucide-react';

export default function SchemaDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [showAddGroup, setShowAddGroup] = useState(false);
    const [showCreateRule, setShowCreateRule] = useState(false);

    const { data: schema, isLoading } = useQuery({
        queryKey: ['signature-schema', id],
        queryFn: () => signaturesApi.getSchema(id),
        enabled: !!id,
    });

    if (isLoading) {
        return (
            <div className="p-6 max-w-4xl mx-auto space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-gray-100 rounded-xl animate-pulse" />
                ))}
            </div>
        );
    }

    if (!schema) {
        return (
            <div className="p-6 text-center">
                <p className="text-red-500 font-medium">Esquema no encontrado</p>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-4xl mx-auto">
            {/* Back + header */}
            <button
                onClick={() => router.back()}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
            >
                <ChevronLeft size={16} /> Volver a Esquemas
            </button>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
                <h1 className="text-2xl font-bold text-gray-900">{schema.name}</h1>
                {schema.description && (
                    <p className="text-sm text-gray-600 mt-1">{schema.description}</p>
                )}
                <p className="text-xs text-gray-400 mt-2 font-mono">
                    Cuenta: {schema.accountId}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Grupos */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                            <Users size={18} className="text-blue-600" />
                            Grupos de Firmantes
                        </h2>
                        <button
                            onClick={() => setShowAddGroup(true)}
                            className="btn-secondary text-xs flex items-center gap-1 py-1.5"
                        >
                            <Plus size={13} /> Agregar
                        </button>
                    </div>

                    {schema.groups.length === 0 ? (
                        <p className="text-sm text-gray-400 italic text-center py-8">
                            Sin grupos definidos
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {schema.groups.map((group) => (
                                <div
                                    key={group.id}
                                    className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center">
                                            <Users size={14} className="text-blue-600" />
                                        </div>
                                        <span className="text-sm font-medium text-gray-800">{group.name}</span>
                                    </div>
                                    <span className="text-xs text-gray-400 flex items-center gap-1">
                                        <User size={11} />
                                        {group.signers?.length ?? 0}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Reglas */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                            <Shield size={18} className="text-purple-600" />
                            Reglas de Firma
                        </h2>
                        <button
                            onClick={() => setShowCreateRule(true)}
                            className="btn-secondary text-xs flex items-center gap-1 py-1.5"
                            disabled={schema.groups.length === 0}
                            title={schema.groups.length === 0 ? 'Primero agregá grupos' : undefined}
                        >
                            <Plus size={13} /> Crear Regla
                        </button>
                    </div>

                    {schema.rules.length === 0 ? (
                        <p className="text-sm text-gray-400 italic text-center py-8">
                            Sin reglas configuradas
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {schema.rules.map((rule) => (
                                <div key={rule.id} className="border border-gray-100 rounded-xl p-4">
                                    <div className="mb-3">
                                        <FacultyBadge code={rule.faculty.code} name={rule.faculty.name} />
                                    </div>

                                    <div className="space-y-2">
                                        {rule.options.map((option, i) => (
                                            <div key={option.id} className="text-sm">
                                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                                                    {i === 0 ? 'Opción 1' : `ó Opción ${i + 1}`}
                                                </span>
                                                <div className="mt-1 pl-2 border-l-2 border-gray-100">
                                                    {option.requirements.map((req, j) => (
                                                        <span key={req.id} className="block text-gray-700">
                                                            {j > 0 && (
                                                                <span className="text-xs text-gray-400 mr-1">+</span>
                                                            )}
                                                            <span className="font-semibold text-gray-900">
                                                                {req.requiredCount}
                                                            </span>{' '}
                                                            firmante(s) del{' '}
                                                            <span className="text-blue-700 font-medium">
                                                                {req.group.name}
                                                            </span>
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {showAddGroup && (
                <AddGroupModal schemaId={id} onClose={() => setShowAddGroup(false)} />
            )}
            {showCreateRule && (
                <CreateRuleModal
                    schemaId={id}
                    groups={schema.groups}
                    onClose={() => setShowCreateRule(false)}
                />
            )}
        </div>
    );
}