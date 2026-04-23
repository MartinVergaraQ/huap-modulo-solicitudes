import { useEffect, useState } from 'react';
import SolicitudForm from './components/SolicitudForm';
import SolicitudesTable from './components/SolicitudesTable';
import EstadoFilter from './components/EstadoFilter';
import {
  crearSolicitud,
  obtenerSolicitudes,
  cambiarEstadoSolicitud,
} from './api/solicitudes';

import type {
  CrearSolicitudPayload,
  EstadoFiltro,
  EstadoSolicitud,
  Solicitud,
} from './types/solicitud';

type AlertType = 'success' | 'error';

interface AlertState {
  type: AlertType;
  message: string;
}

function App() {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<EstadoFiltro>('TODOS');
  const [loading, setLoading] = useState<boolean>(false);
  const [alert, setAlert] = useState<AlertState | null>(null);

  const mostrarAlerta = (type: AlertType, message: string) => {
    setAlert({ type, message });
  };

  const cargarSolicitudes = async (estado?: EstadoFiltro) => {
    setLoading(true);

    try {
      const response = await obtenerSolicitudes(estado);
      setSolicitudes(response.data);
    } catch (error) {
      mostrarAlerta(
        'error',
        error instanceof Error ? error.message : 'Error al cargar solicitudes'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const estado = filtroEstado === 'TODOS' ? undefined : filtroEstado;
    cargarSolicitudes(estado);
  }, [filtroEstado]);

  useEffect(() => {
    if (!alert) return;

    const timeout = window.setTimeout(() => {
      setAlert(null);
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [alert]);

  const handleCrearSolicitud = async (data: CrearSolicitudPayload) => {
    try {
      const response = await crearSolicitud(data);

      mostrarAlerta(
        'success',
        response.message || 'Solicitud creada correctamente'
      );

      const estado = filtroEstado === 'TODOS' ? undefined : filtroEstado;
      await cargarSolicitudes(estado);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Error al crear solicitud';

      mostrarAlerta('error', message);
      throw error;
    }
  };

  const handleCambiarEstado = async (
    id: number,
    estado: EstadoSolicitud
  ) => {
    try {
      const response = await cambiarEstadoSolicitud(id, estado);

      mostrarAlerta(
        'success',
        response.message || 'Estado actualizado correctamente'
      );

      const estadoFiltro = filtroEstado === 'TODOS' ? undefined : filtroEstado;
      await cargarSolicitudes(estadoFiltro);
    } catch (error) {
      mostrarAlerta(
        'error',
        error instanceof Error ? error.message : 'Error al cambiar estado'
      );
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 py-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4">
        <section className="rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-blue-900 p-8 text-white shadow-xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-blue-200">
            Prueba técnica HUAP
          </p>
          <h1 className="text-4xl font-bold">Módulo de Solicitudes</h1>
          <p className="mt-3 max-w-3xl text-slate-200">
            Gestión de solicitudes con creación, listado, filtro por estado y
            actualización de estado.
          </p>
        </section>

        {alert && (
          <div
            className={`sticky top-4 z-50 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${alert.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-red-200 bg-red-50 text-red-700'
              }`}
          >
            {alert.message}
          </div>
        )}

        <div className="grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <SolicitudForm onSubmit={handleCrearSolicitud} />
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <EstadoFilter value={filtroEstado} onChange={setFiltroEstado} />
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              {loading ? (
                <div className="rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center text-slate-500">
                  Cargando solicitudes...
                </div>
              ) : (
                <SolicitudesTable
                  solicitudes={solicitudes}
                  onChangeEstado={handleCambiarEstado}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default App;