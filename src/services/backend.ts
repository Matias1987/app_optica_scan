import { api, ApiError } from '../api/client';
import { config } from '../constants/config';
import type { JsonObject, Operacion, Sucursal, Vendedor } from '../types/domain';
import { cleanReceta } from '../utils/payload';
import { isSucursal } from '../utils/sucursal';

function isVendedor(value: unknown): value is Vendedor {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<Vendedor>;
  return Number.isSafeInteger(item.id) && typeof item.nombre === 'string' && !!item.nombre.trim();
}

export async function getSucursales(signal: AbortSignal): Promise<Sucursal[]> {
  const { data } = await api.get<unknown>(config.sucursales, { signal });
  if (!Array.isArray(data) /*|| !data.every(isSucursal)*/) {
    throw new ApiError('El servidor devolvió una lista de sucursales inválida.');
  }
  return data;
}

export async function getVendedores(signal: AbortSignal): Promise<Vendedor[]> {
  const { data } = await api.get<unknown>(config.vendedores, { signal });
  if (!Array.isArray(data)/* || !data.every(isVendedor)*/) {
    throw new ApiError('El servidor devolvió una lista de vendedores inválida.');
  }
  return data;
}

export async function procesarReceta(uri: string, signal: AbortSignal): Promise<JsonObject> {
  const form = new FormData();
  // React Native FormData accepts file descriptors with a local URI.
  form.append('imagen', { uri, name: 'receta.jpg', type: 'image/jpeg' } as unknown as Blob);
  const { data } = await api.post<unknown>(config.receta, form, {
    signal,
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  if (!data || typeof data !== 'object' || Array.isArray(data) || !cleanReceta(data as JsonObject)) {
    throw new ApiError('El servidor no devolvió datos de la receta.');
  }
  return data as JsonObject;
}

export async function confirmarOperacion(payload: Operacion): Promise<void> {
  await api.post(config.confirmacion, payload);
}
