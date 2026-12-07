import type { DniCode } from '../services/dniCodeReader';
import type { DniData } from '../types/domain';

const namePattern = /^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u;
const datePattern = /^(?:0[1-9]|[12]\d|3[01])\/(?:0[1-9]|1[0-2])\/(?:\d{2}|\d{4})$/;

function documentData(
  numeroDocumento: string, apellido: string, nombre: string,
  fechaNacimiento: string, fechaEmision: string, sexo?: string,
): DniData | undefined {
  if (!/^\d{7,8}$/.test(numeroDocumento) || !namePattern.test(apellido) || !namePattern.test(nombre) ||
      !datePattern.test(fechaNacimiento) || !datePattern.test(fechaEmision) ||
      (sexo !== undefined && !/^[FMX]$/.test(sexo))) return;

  return { numeroDocumento, apellido, nombre, fechaNacimiento, fechaEmision, ...(sexo ? { sexo } : {}) };
}

function decode(code: DniCode): DniData | undefined {
  if (code.value.length > 4096) return;
  const fields = code.value.trim().split('@').map(field => field.trim());
  if (code.type === 'qr') {
    if (fields.length !== 8) return;
    const [tramite, apellido, nombre, dni, ejemplar, nacimiento, emision, token] = fields;
    if (!/^\d{9,11}$/.test(tramite) || !/^[A-Z]{1,2}$/.test(ejemplar) ||
        !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return;

    return documentData(dni, apellido, nombre, nacimiento, emision);
  }

  if (code.type !== 'pdf-417') return;
  // PDF417 cards with the barcode on the front use a trámite-first layout.
  if (fields.length === 8 || fields.length === 9 || (fields.length === 10 && fields[9] === '')) {
    const [tramite, apellido, nombre, sexo, dni, ejemplar, nacimiento, emision] = fields;
    if (!/^\d{9,11}$/.test(tramite) || !/^[A-Z]{1,2}$/.test(ejemplar)) return;
    return documentData(dni, apellido, nombre, nacimiento, emision, sexo);
  }

  // Earlier cards with the barcode on the back encode the DNI number first after the prefix.
  if (fields.length === 16 || fields.length === 17) {
    return documentData(fields[1], fields[4], fields[5], fields[7], fields[9], fields[8]);
  }
}

export function decodeDniCode(codes: readonly DniCode[]): DniData | undefined {
  for (const code of codes) {
    const data = decode(code);
    if (data) return data;
  }
}
