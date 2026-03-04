'use client';

import { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { signaturesApi } from '@/lib/api/signatures';
import { X, Plus, Trash2 } from 'lucide-react';
import type { Group } from '@/types/signatures';

interface Requirement {
    groupId: string;
    requiredCount: number;
}

interface RuleOptionDraft {
    requirements: Requirement[];
}

interface Props {
    schemaId: string;
    groups: Group[];
    onClose: () => void;
}

export function CreateRuleModal({ schemaId, groups, onClose }: Props) {
    const qc = useQueryClient();
    const [facultyId, setFacultyId] = useState('');
    const [description, setDescription] = useState('');
    const [options, setOptions] = useState<RuleOptionDraft[]>([
        { requirements: [{ groupId: '', requiredCount: 1 }] },
    ]);

    const { data: faculties = [] } = useQuery({
        queryKey: ['faculties'],
        queryFn: signaturesApi.listFaculties,
    });

    const mutation = useMutation({
        mutationFn: () =>
            signaturesApi.createRule(schemaId, { facultyId, description, options }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['signature-schema', schemaId] });
            onClose();
        },
    });

    const addOption = () =>
        setOptions([...options, { requirements: [{ groupId: '', requiredCount: 1 }] }]);

    const removeOption = (oi: number) =>
        setOptions(options.filter((_, i) => i !== oi));

    const addRequirement = (oi: number) =>
        setOptions(
            options.map((opt, i) =>
                i === oi
                    ? { ...opt, requirements: [...opt.requirements, { groupId: '', requiredCount: 1 }] }
                    : opt
            )
        );

    const removeRequirement = (oi: number, ri: number) =>
        setOptions(
            options.map((opt, i) =>
                i === oi
                    ? { ...opt, requirements: opt.requirements.filter((_, j) => j !== ri) }
                    : opt
            )
        );

    const updateRequirement = (
        oi: number,
        ri: number,
        field: keyof Requirement,
        value: string | number
    ) =>
        setOptions(
            options.map((opt, i) =>
                i === oi
                    ? {
                        ...opt,
                        requirements: opt.requirements.map((req, j) =>
                            j === ri ? { ...req, [field]: value } : req
                        ),
                    }
                    : opt
            )
        );

    const isValid =
        facultyId &&
        options.every((o) => o.requirements.every((r) => r.groupId && r.requiredCount > 0));

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Crear Regla de Firma</h2>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    {/* Facultad */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Facultad <span className="text-red-500">*</span>
                        </label>
                        <select
                            className="input w-full"
                            value={facultyId}
                            onChange={(e) => setFacultyId(e.target.value)}
                        >
                            <option value="">Seleccionar facultad...</option>
                            {faculties.map((f) => (
                                <option key={f.id} value={f.id}>
                                    {f.description}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                        <input
                            className="input w-full"
                            placeholder="Descripción opcional"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    {/* Opciones (OR) */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <label className="text-sm font-medium text-gray-700">
                                Opciones válidas{' '}
                                <span className="text-gray-400 font-normal">(basta cumplir UNA)</span>
                            </label>
                            <button
                                onClick={addOption}
                                className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                            >
                                <Plus size={14} /> Agregar opción
                            </button>
                        </div>

                        <div className="space-y-4">
                            {options.map((opt, oi) => (
                                <div key={oi} className="border border-gray-200 rounded-xl p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-sm font-semibold text-gray-700">
                                            Opción {oi + 1}
                                        </span>
                                        {options.length > 1 && (
                                            <button
                                                onClick={() => removeOption(oi)}
                                                className="text-red-400 hover:text-red-600"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        {opt.requirements.map((req, ri) => (
                                            <div key={ri} className="flex items-center gap-2">
                                                <select
                                                    className="input flex-1"
                                                    value={req.groupId}
                                                    onChange={(e) => updateRequirement(oi, ri, 'groupId', e.target.value)}
                                                >
                                                    <option value="">Grupo...</option>
                                                    {groups.map((g) => (
                                                        <option key={g.id} value={g.id}>{g.name}</option>
                                                    ))}
                                                </select>
                                                <input
                                                    type="number"
                                                    min={1}
                                                    className="input w-20 text-center"
                                                    value={req.requiredCount}
                                                    onChange={(e) =>
                                                        updateRequirement(oi, ri, 'requiredCount', Number(e.target.value))
                                                    }
                                                />
                                                {opt.requirements.length > 1 && (
                                                    <button
                                                        onClick={() => removeRequirement(oi, ri)}
                                                        className="text-red-400 hover:text-red-600"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        onClick={() => addRequirement(oi)}
                                        className="mt-2 text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                    >
                                        <Plus size={12} /> Agregar grupo a esta opción
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex gap-3 p-6 border-t border-gray-100">
                    <button onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
                    <button
                        className="btn-primary flex-1"
                        onClick={() => mutation.mutate()}
                        disabled={!isValid || mutation.isPending}
                    >
                        {mutation.isPending ? 'Guardando...' : 'Crear Regla'}
                    </button>
                </div>
            </div>
        </div>
    );
}