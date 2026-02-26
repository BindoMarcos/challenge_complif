'use client';
import { useNotifications } from '@/lib/hooks/useNotifications';
import { Sidebar } from '@/components/layout/Sidebar';
import { Toaster } from '@/components/ui/toaster';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    useNotifications(); // Conecta WebSocket globalmente

    return (
        <div className="flex h-screen bg-gray-50">
            <Sidebar />
            <main className="flex-1 overflow-auto">
                {children}
            </main>
            <Toaster />
        </div>
    );
}
