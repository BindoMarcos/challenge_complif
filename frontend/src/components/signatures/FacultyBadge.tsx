interface Props {
    code: string;
    name: string;
}

export function FacultyBadge({ code, name }: Props) {
    return (
        <div className="inline-flex items-center gap-2">
            <span className="px-2 py-0.5 bg-purple-100 text-purple-800 text-xs font-mono rounded-md border border-purple-200">
                {code}
            </span>
            <span className="text-sm text-gray-700">{name}</span>
        </div>
    );
}