'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signaturesApi } from '@/lib/api/signatures';
import { X } from 'lucide-react';

interface Props {
    schemaId: string;
    onClose: () => void;
}

export function AddGroupModal({ schemaId, onClose }: Props) {
    const qc = useQueryClient();
    const [form, setForm] = useState({ name: '', description: '' });

    const mutation = useMutation({
        mutationFn: () => signaturesApi.addGroup(schemaId, form),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['signature-schema', schemaId] });
            onClose();
        },
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold text-gray-900">Agregar Grupo</h2>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nombre <span className="text-red-500">*</span>
                        </label>
                        <input
                            className="input w-full"
                            placeholder="ej: Grupo A"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                        <input
                            className="input w-full"
                            placeholder="Descripción opcional"
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                        />
                    </div>
                </div>

                <div className="flex gap-3 mt-6">
                    <button onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
                    <button
                        className="btn-primary flex-1"
                        onClick={() => mutation.mutate()}
                        disabled={!form.name.trim() || mutation.isPending}
                    >
                        {mutation.isPending ? 'Guardando...' : 'Agregar'}
                    </button>
                </div>
            </div>
        </div>
    );
}