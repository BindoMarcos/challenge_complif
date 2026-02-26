import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { StatusHistory } from '@/types';

const STATUS_LABELS: Record<string, string> = {
    pending: 'Pendiente',
    in_review: 'En Revisión',
    approved: 'Aprobada',
    rejected: 'Rechazada',
};

const STATUS_COLORS: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    in_review: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
};

export function StatusTimeline({ history }: { history: StatusHistory[] }) {
    return (
        <div className="space-y-4">
            {history.map((item, i) => (
                <div key={item.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full mt-1 ${STATUS_COLORS[item.toStatus].split(' ')[0]}`} />
                        {i < history.length - 1 && <div className="w-0.5 h-full bg-gray-200 mt-1" />}
                    </div>
                    <div className="pb-4">
                        <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[item.toStatus]}`}>
                                {STATUS_LABELS[item.toStatus]}
                            </span>
                            <span className="text-sm text-gray-500">
                                {format(new Date(item.changedAt), "d MMM yyyy 'a las' HH:mm", { locale: es })}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                            por <strong>{item.changedBy.name}</strong>
                        </p>
                        {item.notes && <p className="text-sm text-gray-500 mt-1 italic">"{item.notes}"</p>}
                    </div>
                </div>
            ))}
        </div>
    );
}
