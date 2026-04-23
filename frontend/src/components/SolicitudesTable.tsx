import type { EstadoSolicitud, Solicitud } from '../types/solicitud';

interface Props {
    solicitudes: Solicitud[];
    onChangeEstado: (id: number, estado: EstadoSolicitud) => Promise<void>;
}

const estadoBadgeStyles: Record<EstadoSolicitud, string> = {
    PENDIENTE: 'border border-amber-200 bg-amber-100 text-amber-700',
    APROBADA: 'border border-emerald-200 bg-emerald-100 text-emerald-700',
    RECHAZADA: 'border border-red-200 bg-red-100 text-red-700',
};

const estadoOptions: EstadoSolicitud[] = ['PENDIENTE', 'APROBADA', 'RECHAZADA'];

function formatFecha(fecha: string): string {
    const date = new Date(fecha.replace(' ', 'T'));

    if (Number.isNaN(date.getTime())) {
        return fecha;
    }

    return new Intl.DateTimeFormat('es-CL', {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(date);
}

export default function SolicitudesTable({
    solicitudes,
    onChangeEstado,
}: Props) {
    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900">Listado de solicitudes</h2>
                    <p className="mt-2 text-sm text-slate-500">
                        Revisa la información registrada y actualiza el estado cuando corresponda.
                    </p>
                </div>

                <div className="inline-flex items-center rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                    Total: {solicitudes.length}
                </div>
            </div>

            {solicitudes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-slate-500">
                    No hay solicitudes para mostrar.
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 bg-white">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
                                        ID
                                    </th>
                                    <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
                                        Nombre
                                    </th>
                                    <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
                                        RUT
                                    </th>
                                    <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
                                        Correo
                                    </th>
                                    <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
                                        Tipo
                                    </th>
                                    <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
                                        Descripción
                                    </th>
                                    <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
                                        Estado
                                    </th>
                                    <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
                                        Fecha
                                    </th>
                                    <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
                                        Cambiar estado
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200">
                                {solicitudes.map((solicitud) => (
                                    <tr key={solicitud.id} className="align-top hover:bg-slate-50">
                                        <td className="px-4 py-4 text-sm font-medium text-slate-700">
                                            {solicitud.id}
                                        </td>

                                        <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                                            <div className="max-w-[180px] break-words">
                                                {solicitud.nombre_completo}
                                            </div>
                                        </td>

                                        <td className="px-4 py-4 text-sm text-slate-700">
                                            {solicitud.rut}
                                        </td>

                                        <td className="px-4 py-4 text-sm text-slate-700">
                                            <div className="max-w-[220px] break-words">
                                                {solicitud.correo}
                                            </div>
                                        </td>

                                        <td className="px-4 py-4 text-sm text-slate-700">
                                            <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                                {solicitud.tipo_solicitud}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 text-sm text-slate-700">
                                            <div className="max-w-[260px] break-words whitespace-normal">
                                                {solicitud.descripcion}
                                            </div>
                                        </td>

                                        <td className="px-4 py-4 text-sm">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${estadoBadgeStyles[solicitud.estado]}`}
                                            >
                                                {solicitud.estado}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 text-sm text-slate-700">
                                            <div className="min-w-[120px]">
                                                {formatFecha(solicitud.fecha_creacion)}
                                            </div>
                                        </td>

                                        <td className="px-4 py-4 text-sm">
                                            <select
                                                value={solicitud.estado}
                                                onChange={(e) =>
                                                    onChangeEstado(
                                                        solicitud.id,
                                                        e.target.value as EstadoSolicitud
                                                    )
                                                }
                                                className="min-w-[150px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                            >
                                                {estadoOptions.map((estado) => (
                                                    <option key={estado} value={estado}>
                                                        {estado}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}