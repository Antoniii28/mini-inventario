import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('Día 7 - Editar producto', async ({ page }) => {
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;

  if (!email || !password) {
    throw new Error('Faltan TEST_EMAIL o TEST_PASSWORD en .env');
  }

  const sku = `D7-EDIT-${randomUUID()}`;
  let intentoRegistro = false;

  await page.goto('/');
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Ingresar' }).click();

  await expect(
    page.getByRole('heading', { name: 'Mi inventario' })
  ).toBeVisible();

  const fila = page.locator('#product-list tr').filter({
    has: page.getByRole('cell', { name: sku, exact: true })
  });

  // "Editar" usa dos window.prompt: primero la cantidad y luego el mínimo.
  function responderPrompts(respuestas) {
    const pendientes = [...respuestas];
    const manejador = async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      const respuesta = pendientes.shift();
      if (respuesta === undefined) await dialog.dismiss();
      else await dialog.accept(respuesta);
      if (pendientes.length === 0) page.off('dialog', manejador);
    };
    page.on('dialog', manejador);
  }

  try {
    // Preparación: registrar un producto propio de esta prueba (en orden: 10 ≥ 5).
    await page.getByLabel('Nombre del producto').fill('Producto de prueba Día 7');
    await page.getByLabel('Código SKU').fill(sku);
    await page.getByLabel('Cantidad', { exact: true }).fill('10');
    await page.getByLabel('Cantidad mínima').fill('5');

    intentoRegistro = true;
    await page.getByRole('button', { name: /Registrar producto/ }).click();

    await expect(fila).toBeVisible();
    await expect(fila.getByRole('cell').nth(2)).toHaveText('10');
    await expect(fila.getByRole('cell').nth(3)).toHaveText('5');
    await expect(fila).toContainText('En orden');

    // Caso correcto: bajar la cantidad por debajo del mínimo.
    responderPrompts(['3', '6']);
    await fila.getByRole('button', { name: 'Editar' }).click();

    await expect(fila.getByRole('cell').nth(2)).toHaveText('3');
    await expect(fila.getByRole('cell').nth(3)).toHaveText('6');
    await expect(fila).toContainText('Bajo mínimo');
    await expect(page.locator('#list-error')).toBeHidden();

    // Caso de error: valor no válido, no debe guardar nada.
    responderPrompts(['-1', '6']);
    await fila.getByRole('button', { name: 'Editar' }).click();

    await expect(page.getByRole('alert').filter({ hasText: 'La cantidad debe ser' }))
      .toHaveText('La cantidad debe ser un número entero mayor o igual a 0');
    await expect(fila.getByRole('cell').nth(2)).toHaveText('3');
    await expect(fila.getByRole('cell').nth(3)).toHaveText('6');

    // Cancelar el primer prompt tampoco cambia el producto.
    responderPrompts([undefined]);
    await fila.getByRole('button', { name: 'Editar' }).click();
    await expect(fila.getByRole('cell').nth(2)).toHaveText('3');

  } finally {
    if (intentoRegistro) {
      const limpieza = await page.evaluate(async (skuPrueba) => {
        const { createClient } = await import(
          'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm'
        );

        const supabase = createClient(
          window.SUPABASE_URL,
          window.SUPABASE_KEY
        );

        const { data, error } = await supabase
          .from('productos')
          .delete()
          .eq('sku', skuPrueba)
          .select('id');

        return {
          eliminados: data?.length ?? 0,
          error: error?.message ?? null
        };
      }, sku);

      expect(limpieza.error).toBeNull();
      expect(limpieza.eliminados).toBe(1);
    }
  }
});
