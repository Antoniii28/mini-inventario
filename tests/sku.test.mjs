import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as logic from '../public/logic.mjs';

// Día 10 · Issue #27: forma canónica del SKU.
test('normalizeSku existe', () => {
  assert.equal(typeof logic.normalizeSku, 'function');
});

test('normalizeSku quita caracteres invisibles de formato', () => {
  assert.equal(logic.normalizeSku('ARR-001​'), 'ARR-001');
  assert.equal(logic.normalizeSku('﻿ARR‍-001⁠'), 'ARR-001');
});

test('normalizeSku convierte espacios Unicode en un espacio normal y recorta', () => {
  assert.equal(logic.normalizeSku('ARR 001'), 'ARR 001');
  assert.equal(logic.normalizeSku('  ARR 　\t 001  '), 'ARR 001');
});

test('normalizeSku aplica NFKC (caracteres de ancho completo)', () => {
  assert.equal(logic.normalizeSku('ＡＲＲ－００１'), 'ARR-001');
});

test('validateProduct guarda el SKU normalizado', () => {
  const r = logic.validateProduct({ nombre: 'Arroz', sku: 'ARR 001​', cantidad: '3', minimo: '1' });
  assert.equal(r.valid, true);
  assert.equal(r.value.sku, 'ARR 001');
});

test('validateProduct rechaza un SKU formado solo por caracteres invisibles', () => {
  const r = logic.validateProduct({ nombre: 'Arroz', sku: '​ ', cantidad: '3', minimo: '1' });
  assert.equal(r.valid, false);
  assert.equal(r.errors.sku, 'El SKU es obligatorio');
});
