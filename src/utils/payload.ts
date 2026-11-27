import type { DniData, JsonObject, JsonValue, Operacion } from '../types/domain';

function clean(value: JsonValue): JsonValue | undefined {
  if (value === null) return;
  if (typeof value === 'string') return value.trim() ? value : undefined;
  if (Array.isArray(value)) {
    const items = value.map(clean).filter(item => item !== undefined);
    return items.length ? items : undefined;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value).flatMap(([key, item]) => {
      const cleaned = clean(item);
      return cleaned === undefined ? [] : [[key, cleaned] as const];
    });
    return entries.length ? Object.fromEntries(entries) : undefined;
  }
  return value;
}

export function cleanReceta(receta: JsonObject): JsonObject | undefined {
  return clean(receta) as JsonObject | undefined;
}

export function buildPayload(sucursalId: number, vendedorId: number, dni?: DniData | null, receta?: JsonObject | null): Operacion {
  const payload: Operacion = { sucursalId, vendedorId };
  if (dni) payload.dni = clean({ ...dni }) as DniData | undefined;
  if (receta) {
    const cleaned = cleanReceta(receta);
    if (cleaned) payload.receta = cleaned;
  }
  if (!payload.dni) delete payload.dni;
  return payload;
}
