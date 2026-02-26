'use client';
import { useState } from 'react';
import { useBusinesses } from '@/lib/hooks/useBusinesses';
import { BusinessTable } from '@/components/businesses/BusinessTable';
import { BusinessFilters } from '@/components/businesses/BusinessFilters';

export default function BusinessesPage() {
    const [filters, setFilters] = useState({ page: 1, limit: 20 });
    const { data, isLoading, error } = useBusinesses(filters);

    return (
        <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Empresas</h1>
                <a href="/businesses/new" className="btn-primary">+ Nueva empresa</a>
            </div>

            <BusinessFilters onChange={(f) => setFilters({ ...filters, ...f, page: 1 })} />

            {isLoading && <div className="text-center py-8">Cargando...</div>}
            {error && <div className="text-red-500">Error al cargar empresas</div>}
            {data && (
                <>
                    <BusinessTable businesses={data.data} />
                    {/* Paginación */}
                    <div className="flex justify-between items-center text-sm text-gray-500">
                        <span>Total: {data.total} empresas</span>
                        <div className="flex gap-2">
                            <button onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
                                disabled={filters.page <= 1}>Anterior</button>
                            <span>Página {filters.page}</span>
                            <button onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
                                disabled={filters.page * filters.limit >= data.total}>Siguiente</button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
