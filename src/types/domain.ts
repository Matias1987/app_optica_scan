export interface DniData {
  numeroDocumento: string;
  apellido: string;
  nombre: string;
  sexo?: string;
  fechaNacimiento?: string;
  fechaEmision?: string;
}

export interface Sucursal {
  id: number;
  nombre: string;
}

export interface Vendedor {
  id: number;
  nombre: string;
}

export type JsonValue = string | number | boolean | null | JsonValue[] | JsonObject;
export interface JsonObject {
  [key: string]: JsonValue;
}

export interface Operacion {
  sucursalId: number;
  vendedorId: number;
  dni?: DniData;
  receta?: JsonObject;
}
