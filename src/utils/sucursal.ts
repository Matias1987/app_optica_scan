import type { Sucursal } from '../types/domain';

export function isSucursal(value: unknown): value is Sucursal {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<Sucursal>;
  return Number.isSafeInteger(item.id) && typeof item.nombre === 'string' && !!item.nombre.trim();
}
