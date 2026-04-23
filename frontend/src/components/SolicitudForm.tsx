import { useState } from 'react';
import type { CrearSolicitudPayload } from '../types/solicitud';
import { TIPOS_SOLICITUD } from '../utils/constants';

interface Props {
    onSubmit: (data: CrearSolicitudPayload) => Promise<void>;
}

export default function SolicitudForm({ onSubmit }: Props) {
    const [form, setForm] = useState<CrearSolicitudPayload>({
        nombre_completo: '',
        rut: '',
        correo: '',
        tipo_solicitud: 'ACCESO',
        descripcion: '',
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = event.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);

        try {
            await onSubmit(form);

            setForm({
                nombre_completo: '',
                rut: '',
                correo: '',
                tipo_solicitud: 'ACCESO',
                descripcion: '',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Crear solicitud</h2>
                <p className="mt-2 text-sm text-slate-500">
                    Completa los datos para registrar una nueva solicitud.
                </p>
            </div>

            <div className="grid gap-4">
                <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Nombre completo
                    </label>
                    <input
                        type="text"
                        name="nombre_completo"
                        value={form.nombre_completo}
                        onChange={handleChange}
                        placeholder="Ej: Martín Vergara Quiroz"
                        required
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        RUT
                    </label>
                    <input
                        type="text"
                        name="rut"
                        value={form.rut}
                        onChange={handleChange}
                        placeholder="Ej: 12.345.678-9"
                        required
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Correo
                    </label>
                    <input
                        type="email"
                        name="correo"
                        value={form.correo}
                        onChange={handleChange}
                        placeholder="Ej: martin@correo.com"
                        required
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Tipo de solicitud
                    </label>
                    <select
                        name="tipo_solicitud"
                        value={form.tipo_solicitud}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    >
                        {TIPOS_SOLICITUD.map((tipo) => (
                            <option key={tipo} value={tipo}>
                                {tipo}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Descripción
                    </label>
                    <textarea
                        name="descripcion"
                        value={form.descripcion}
                        onChange={handleChange}
                        placeholder="Describe el detalle de la solicitud"
                        required
                        rows={5}
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                    {form.tipo_solicitud === 'PERMISO' && (
                        <p className="mt-2 text-xs text-slate-500">
                            Para solicitudes de tipo PERMISO, la descripción debe tener al menos 20 caracteres.
                        </p>
                    )}
                </div>
            </div>

            <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
                {loading ? 'Guardando...' : 'Crear solicitud'}
            </button>
        </form>
    );
}