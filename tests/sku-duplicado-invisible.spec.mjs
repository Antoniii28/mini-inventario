import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// Día 10 · Issue #27: «Pude registrar dos productos con el mismo SKU».
// Un SKU pegado desde Excel/Word/web puede traer caracteres invisibles (espacio de ancho cero U+200B)
// o espacios de no separación (U+00A0). Se ven idénticos al SKU existente y no deben crear un duplicado.

const email = process.env.TEST_EMAIL;
const password = process.env.TEST_PASSWORD;

test('Día 10 - Un SKU que se ve igual a uno existente se rechaza', async ({ page }) => {
  test.skip(!email || !password, 'Faltan TEST_EMAIL o TEST_PASSWORD');

  const id = randomUUID().slice(0, 8).toUpperCase();
  const sku = `D10-${id}`;
  const skuConEspacios = `D10 ESP ${id}`;
  const variantes = [
    { nombre: 'Copia con espacio de ancho cero', sku: `${sku}​` },
    { nombre: 'Copia con espacios de no separación', sku: skuConEspacios.replaceAll(' ', ' ') }
  ];
  const intentados = [sku, skuConEspacios, ...variantes.map((v) => v.sku)];
  let intentoRegistro = false;

  async function registrar(nombre, codigo) {
    await page.getByLabel('Nombre del producto').fill(nombre);
    await page.getByLabel('Código SKU').fill(codigo);
    await page.getByLabel('Cantidad', { exact: true }).fill('5');
    await page.getByLabel('Cantidad mínima').fill('1');
    intentoRegistro = true;
    await page.getByRole('button', { name: /Registrar producto/ }).click();
  }
  const filas = (codigo) => page.getByRole('row').filter({ has: page.getByRole('cell', { name: codigo, exact: true }) });

  await page.goto('/');
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('heading', { name: 'Mi inventario' })).toBeVisible();

  try {
    // Caso correcto: los dos SKU originales se guardan.
    await registrar('Original D10', sku);
    await expect(page.getByRole('status').filter({ hasText: 'Producto registrado correctamente' })).toBeVisible();
    await expect(filas(sku)).toHaveCount(1);
    await registrar('Original D10 con espacios', skuConEspacios);
    await expect(filas(skuConEspacios)).toHaveCount(1);

    // Casos de error: cada variante invisible debe rechazarse como SKU repetido y no crear otra fila.
    for (const variante of variantes) {
      await registrar(variante.nombre, variante.sku);
      await expect(page.getByRole('alert').filter({ hasText: 'Ya tienes un producto con ese SKU' })).toBeVisible();
      await expect(page.getByRole('cell', { name: variante.nombre, exact: true })).toHaveCount(0);
    }

    // Recargar: en la base tampoco quedaron duplicados.
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Mi inventario' })).toBeVisible();
    await expect(filas(sku)).toHaveCount(1);
    await expect(filas(skuConEspacios)).toHaveCount(1);
  } finally {
    if (intentoRegistro) {
      // Borra solo los SKU exactos que intentó esta prueba (incluidas las variantes, por si el error las dejó guardar).
      const limpieza = await page.evaluate(async (skus) => {
        const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm');
        const supabase = createClient(window.SUPABASE_URL, window.SUPABASE_KEY);
        const { data, error } = await supabase.from('productos').delete().in('sku', skus).select('id');
        return { eliminados: data?.length ?? 0, error: error?.message ?? null };
      }, intentados);
      expect(limpieza.error).toBeNull();
      expect(limpieza.eliminados).toBeGreaterThanOrEqual(2);
    }
  }
});
