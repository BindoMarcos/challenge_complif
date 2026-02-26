'use client';
import { BusinessForm } from '@/components/businesses/BusinessForm';

export default function NewBusinessPage() {
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center gap-4">
        <a href="/businesses" className="text-sm text-gray-500 hover:text-gray-700">← Volver</a>
      </div>
      <h1 className="text-2xl font-bold text-gray-900">Nueva Empresa</h1>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <BusinessForm />
      </div>
    </div>
  );
}
