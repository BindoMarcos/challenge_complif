'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import {
    BuildingOffice2Icon, HomeIcon, ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { PenLine } from 'lucide-react';

const navItems = [
    { href: '/businesses', label: 'Empresas', icon: BuildingOffice2Icon },
    { href: '/signatures', icon: PenLine, label: 'Firmas' }
];

export function Sidebar() {
    const pathname = usePathname();
    const { user, logout, isAdmin } = useAuth();

    return (
        <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
            {/* Logo */}
            <div className="p-5 border-b border-gray-100">
                <span className="text-xl font-bold text-gray-900">complif.</span>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-3 space-y-1">
                {navItems.map(({ href, label, icon: Icon }) => (
                    <Link
                        key={href}
                        href={href}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${pathname.startsWith(href)
                            ? 'bg-blue-50 text-blue-700 font-medium'
                            : 'text-gray-600 hover:bg-gray-50'
                            }`}
                    >
                        <Icon className="w-4 h-4" />
                        {label}
                    </Link>
                ))}
            </nav>

            {/* User info + logout */}
            <div className="p-4 border-t border-gray-100">
                <div className="mb-3">
                    <p className="text-sm font-medium text-gray-800 truncate">{user?.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${isAdmin() ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                        {isAdmin() ? 'Admin' : 'Viewer'}
                    </span>
                </div>
                <button
                    onClick={logout}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors w-full"
                >
                    <ArrowRightOnRectangleIcon className="w-4 h-4" />
                    Cerrar sesión
                </button>
            </div>
        </aside>
    );
}