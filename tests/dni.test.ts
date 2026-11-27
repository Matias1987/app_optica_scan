import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extractDni } from '../src/utils/dni.ts';

test('extrae datos de etiquetas bilingües y números con puntos', () => {
  const input = [
    'Documento / Document', '12.345.678', 'Apellido / Surname', 'PÉREZ',
    'Nombre / Name: JUAN', 'Sexo / Sex', 'M', 'Fecha de nacimiento / Date of birth', '17/03/1990',
  ].join('\n');
  assert.deepEqual(extractDni(input), {
    numeroDocumento: '12345678', apellido: 'PÉREZ', nombre: 'JUAN', sexo: 'M', fechaNacimiento: '17/03/1990',
  });
});

test('acepta OCR parcial para completar manualmente', () => {
  assert.deepEqual(extractDni('Nombre\nSexo / Sex\nF\n12.345.678'), { numeroDocumento: '12345678', sexo: 'F' });
});
