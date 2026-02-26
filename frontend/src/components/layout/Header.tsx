'use client';
import { useAuth } from '@/lib/hooks/useAuth';

export function Header({ title, children }: { title: string; children?: React.ReactNode }) {
  const { user, isAdmin } = useAuth();
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <div className="flex items-center gap-4">
          {children}
          <div className="text-right">
            <p className="text-sm font-medium text-gray-700">{user?.name}</p>
            <p className="text-xs text-gray-500">{isAdmin() ? 'Administrador' : 'Visor'}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
