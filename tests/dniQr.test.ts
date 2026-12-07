import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodeDniCode } from '../src/useCases/decodeDniCode.ts';

const qr = '0000000000@PÉREZ@ANA MARÍA@12345678@A@13/03/83@30/07/26@header.payload.signature';
const pdf417 = '00000000000@PÉREZ@ANA MARÍA@X@12345678@AA@13/03/1983@30/07/2020@999';

test('extrae únicamente los campos de DNI del QR estructurado', () => {
  assert.deepEqual(decodeDniCode([{ type: 'qr', value: qr }]), {
    numeroDocumento: '12345678', apellido: 'PÉREZ', nombre: 'ANA MARÍA',
    fechaNacimiento: '13/03/83', fechaEmision: '30/07/26',
  });
});

test('acepta PDF417 de frente y de reverso', () => {
  const expected = {
    numeroDocumento: '12345678', apellido: 'PÉREZ', nombre: 'ANA MARÍA', sexo: 'X',
    fechaNacimiento: '13/03/1983', fechaEmision: '30/07/2020',
  };
  const back = ['', '12345678', 'A', '', 'PÉREZ', 'ANA MARÍA', 'ARG', '13/03/1983',
    'X', '30/07/2020', '', '', '30/07/2035', '', '', ''].join('@');
  assert.deepEqual(decodeDniCode([{ type: 'qr', value: 'https://example.org' }, { type: 'pdf-417', value: pdf417 }]), expected);
  assert.deepEqual(decodeDniCode([{ type: 'pdf-417', value: back }]), expected);
  assert.deepEqual(decodeDniCode([{ type: 'pdf-417', value: `${pdf417}@` }]), expected);
});

test('descarta códigos ajenos, incompletos o de tipo incorrecto', () => {
  assert.equal(decodeDniCode([]), undefined);
  assert.equal(decodeDniCode([
    { type: 'qr', value: 'https://example.org' },
    { type: 'qr', value: qr.replace('@12345678@', '@1234@') },
    { type: 'qr', value: qr.replace('.signature', '') },
    { type: 'pdf-417', value: pdf417.replace('@X@', '@Q@') },
    { type: 'qr', value: pdf417 },
    { type: 'pdf-417', value: qr },
  ]), undefined);
});
