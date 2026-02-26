'use client';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Business } from '@/types';
import { StatusBadge } from './StatusBridge';

export function BusinessTable({ businesses }: { businesses: Business[] }) {
  if (!businesses.length) {
    return (
      <div className="text-center py-12 text-gray-500 bg-white rounded-lg border border-gray-200">
        No se encontraron empresas
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Empresa</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">ID Fiscal</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">País</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Industria</th>
            <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Riesgo</th>
            <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Estado</th>
            <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Creada</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {businesses.map((b) => (
            <tr key={b.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3">
                <Link href={`/businesses/${b.id}`} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                  {b.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">{b.taxId}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{b.country}</td>
              <td className="px-4 py-3 text-sm text-gray-600 capitalize">{b.industry.replace('_', ' ')}</td>
              <td className="px-4 py-3 text-center">
                <span className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-sm font-bold ${
                  b.riskScore > 70 ? 'bg-red-100 text-red-700' : b.riskScore > 40 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                }`}>
                  {b.riskScore}
                </span>
              </td>
              <td className="px-4 py-3 text-center">
                <StatusBadge status={b.status} />
              </td>
              <td className="px-4 py-3 text-sm text-gray-500 text-right">
                {format(new Date(b.createdAt), 'd MMM yyyy', { locale: es })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
