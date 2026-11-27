import axios from 'axios';
import { config } from '../constants/config';

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'No se pudo completar la acción.';
}

export const api = axios.create({
  baseURL: config.baseURL,
  timeout: 20000,
  allowAbsoluteUrls: false,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use(request => {
  if (!/^https:\/\//i.test(config.baseURL)) {
    throw new ApiError('Configurá API_BASE_URL con la URL HTTPS del servidor.');
  }
  return request;
});

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error;
  const status = error.response?.status;
  const timeout = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
  const network = error.code === 'ERR_NETWORK';
  const request = error.config as (typeof error.config & { retried?: boolean });
  if (request?.method === 'get' && !request.retried && !request.signal?.aborted &&
      (timeout || network || status === 502 || status === 503 || status === 504)) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return api.request({ ...request, retried: true } as typeof request);
  }
  if (timeout) throw new ApiError('El servidor tardó demasiado en responder.');
  if (network) throw new ApiError('No hay conexión con el servidor. Revisá tu conexión.');
  if (status === 400 || status === 422) throw new ApiError('El servidor rechazó los datos. Revisá la carga.');
  if (status === 401 || status === 403) throw new ApiError('El servidor rechazó el acceso.');
  if (status && status >= 500) throw new ApiError('El servidor no está disponible en este momento.');
  throw new ApiError(status ? `La solicitud falló (HTTP ${status}).` : 'No se pudo realizar la solicitud.');
});
