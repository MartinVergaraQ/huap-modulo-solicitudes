import type {
    CrearSolicitudPayload,
    EstadoFiltro,
    EstadoSolicitud,
    Solicitud,
} from '../types/solicitud';
import { API_BASE_URL } from '../utils/constants';

export interface ListResponse {
    success: boolean;
    data: Solicitud[];
    pagination: {
        total: number;
        limit: number;
        offset: number;
    };
}

export interface ItemResponse {
    success: boolean;
    message?: string;
    data: Solicitud;
}

interface ErrorResponse {
    success?: boolean;
    message?: string;
}

async function parseResponse<T>(response: Response): Promise<T> {
    let data: T | ErrorResponse;

    try {
        data = await response.json();
    } catch {
        throw new Error('La respuesta del servidor no es válida');
    }

    if (!response.ok) {
        const errorData = data as ErrorResponse;
        throw new Error(errorData.message || 'Ocurrió un error en la solicitud');
    }

    return data as T;
}

export async function obtenerSolicitudes(
    estado?: EstadoFiltro
): Promise<ListResponse> {
    const url = new URL(API_BASE_URL);

    if (estado && estado !== 'TODOS') {
        url.searchParams.set('estado', estado);
    }

    const response = await fetch(url.toString());

    return parseResponse<ListResponse>(response);
}

export async function crearSolicitud(
    payload: CrearSolicitudPayload
): Promise<ItemResponse> {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    return parseResponse<ItemResponse>(response);
}

export async function cambiarEstadoSolicitud(
    id: number,
    estado: EstadoSolicitud
): Promise<ItemResponse> {
    const response = await fetch(`${API_BASE_URL}/${id}/estado`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ estado }),
    });

    return parseResponse<ItemResponse>(response);
}