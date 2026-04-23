import type { EstadoFiltro } from '../types/solicitud';

interface Props {
    value: EstadoFiltro;
    onChange: (value: EstadoFiltro) => void;
}

const options: { label: string; value: EstadoFiltro }[] = [
    { label: 'Todos', value: 'TODOS' },
    { label: 'Pendiente', value: 'PENDIENTE' },
    { label: 'Aprobada', value: 'APROBADA' },
    { label: 'Rechazada', value: 'RECHAZADA' },
];

export default function EstadoFilter({ value, onChange }: Props) {
    return (
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Filtrar solicitudes</h2>
                <p className="mt-2 text-sm text-slate-500">
                    Selecciona un estado para acotar el listado.
                </p>
            </div>

            <div className="w-full md:max-w-xs">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Estado
                </label>
                <select
                    value={value}
                    onChange={(e) => onChange(e.target.value as EstadoFiltro)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}