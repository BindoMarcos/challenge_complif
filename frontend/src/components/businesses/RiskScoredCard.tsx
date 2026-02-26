import type { RiskDetails } from '@/types';

export function RiskScoreCard({ score, details }: { score: number; details: RiskDetails }) {
    const color = score > 70 ? 'text-red-600' : score > 40 ? 'text-yellow-600' : 'text-green-600';
    const bgColor = score > 70 ? 'border-red-200 bg-red-50' : score > 40 ? 'border-yellow-200 bg-yellow-50' : 'border-green-200 bg-green-50';

    return (
        <div className={`border rounded-lg p-4 ${bgColor}`}>
            <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Risk Score</h3>
                <span className={`text-3xl font-bold ${color}`}>{score}</span>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div
                    className={`h-2 rounded-full ${score > 70 ? 'bg-red-500' : score > 40 ? 'bg-yellow-500' : 'bg-green-500'}`}
                    style={{ width: `${score}%` }}
                />
            </div>

            {details.requiresManualReview && (
                <p className="text-red-600 text-sm font-medium mb-3">⚠️ Requiere revisión manual</p>
            )}

            <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                    <span>País ({details.country.risk === 'high' ? '🔴' : '🟢'})</span>
                    <span>+{details.country.points} pts</span>
                </div>
                <div className="flex justify-between">
                    <span>Industria ({details.industry.risk === 'high' ? '🔴' : '🟢'})</span>
                    <span>+{details.industry.points} pts</span>
                </div>
                <div className="flex justify-between">
                    <span>Docs faltantes ({details.documentation.missing.length})</span>
                    <span>+{details.documentation.points} pts</span>
                </div>
                {details.documentation.missing.length > 0 && (
                    <div className="text-gray-500 text-xs">
                        Falta: {details.documentation.missing.join(', ')}
                    </div>
                )}
            </div>
        </div>
    );
}
