import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPayload } from '../src/utils/payload.ts';

const dni = { numeroDocumento: '12345678', nombre: 'Juan', apellido: 'Perez' };
const receta = { paciente: 'Juan Perez', medicamentos: [{ nombre: 'Ibuprofeno', cantidad: 1 }] };
const required = { sucursalId: 3, vendedorId: 15 };

test('incluye sucursal y vendedor con cualquiera de las capturas opcionales', () => {
  assert.deepEqual(buildPayload(3, 15), required);
  assert.deepEqual(buildPayload(3, 15, dni), { ...required, dni });
  assert.deepEqual(buildPayload(3, 15, null, receta), { ...required, receta });
  assert.deepEqual(buildPayload(3, 15, dni, receta), { ...required, dni, receta });
  assert.deepEqual(buildPayload(8, 15), { sucursalId: 8, vendedorId: 15 });
});

test('limpia los datos anidados sin descartar cero ni falso', () => {
  assert.deepEqual(buildPayload(3, 15, { ...dni, sexo: ' ' }, {
    paciente: null,
    medicamentos: [{ nombre: '', cantidad: 0 }, {}, null],
    metadata: { origen: ' ', verificado: false },
  }), {
    ...required,
    dni,
    receta: { medicamentos: [{ cantidad: 0 }], metadata: { verificado: false } },
  });
  assert.deepEqual(buildPayload(3, 15, null, { vacío: { lista: [null, {}] } }), required);
});
