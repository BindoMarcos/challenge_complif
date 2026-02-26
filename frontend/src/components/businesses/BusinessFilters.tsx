'use client';
import { useState } from 'react';
import type { BusinessStatus } from '@/types';

interface FiltersProps {
  onChange: (filters: { name?: string; status?: string; country?: string }) => void;
}

export function BusinessFilters({ onChange }: FiltersProps) {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [country, setCountry] = useState('');

  const handleChange = (updates: Record<string, string>) => {
    const newFilters = { name, status, country, ...updates };
    if (updates.name !== undefined) setName(updates.name);
    if (updates.status !== undefined) setStatus(updates.status);
    if (updates.country !== undefined) setCountry(updates.country);
    onChange({
      name: newFilters.name || undefined,
      status: newFilters.status || undefined,
      country: newFilters.country || undefined,
    });
  };

  return (
    <div className="flex flex-wrap gap-3 items-center bg-white p-4 rounded-lg border border-gray-200">
      <input
        type="text"
        placeholder="Buscar por nombre..."
        value={name}
        onChange={(e) => handleChange({ name: e.target.value })}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
      />
      <select
        value={status}
        onChange={(e) => handleChange({ status: e.target.value })}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
      >
        <option value="">Todos los estados</option>
        <option value="pending">Pendiente</option>
        <option value="in_review">En Revisión</option>
        <option value="approved">Aprobada</option>
        <option value="rejected">Rechazada</option>
      </select>
      <input
        type="text"
        placeholder="País (ej: AR)"
        value={country}
        onChange={(e) => handleChange({ country: e.target.value.toUpperCase() })}
        maxLength={2}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-28"
      />
      {(name || status || country) && (
        <button
          onClick={() => { setName(''); setStatus(''); setCountry(''); onChange({}); }}
          className="text-sm text-gray-500 hover:text-gray-700 underline"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
}
