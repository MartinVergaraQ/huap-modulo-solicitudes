export type EstadoSolicitud = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';
export type EstadoFiltro = 'TODOS' | EstadoSolicitud;
export type TipoSolicitud = 'ACCESO' | 'SOPORTE' | 'PERMISO';

export interface Solicitud {
    id: number;
    nombre_completo: string;
    rut: string;
    correo: string;
    tipo_solicitud: TipoSolicitud;
    descripcion: string;
    estado: EstadoSolicitud;
    fecha_creacion: string;
}

export interface CrearSolicitudPayload {
    nombre_completo: string;
    rut: string;
    correo: string;
    tipo_solicitud: TipoSolicitud;
    descripcion: string;
}