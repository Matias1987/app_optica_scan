import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra;

function env(key: string, fallback = ''): string {
  const value: unknown = extra?.[key];
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

export const config = {
  baseURL: env('API_BASE_URL'),
  receta: env('RECETA_ENDPOINT', '/api/recetas/procesar'),
  vendedores: env('VENDEDORES_ENDPOINT', '/api/vendedores'),
  confirmacion: env('CONFIRMACION_ENDPOINT', '/api/operaciones/confirmar'),
  sucursales: env('SUCURSALES_ENDPOINT', '/api/sucursales'),
};
