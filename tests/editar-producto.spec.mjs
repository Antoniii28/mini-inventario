import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

const email = process.env.TEST_EMAIL;
const password = process.env.TEST_PASSWORD;

test('Editar producto: cambio válido y rechazo de una cantidad negativa', async ({ page }) => {
  test.skip(!email || !password, 'Faltan TEST_EMAIL o TEST_PASSWORD');

  const sku = `PI-EDIT-${randomUUID()}`;
  const nombre = 'Producto de prueba edición';
  let intentoRegistro = false;

  // Un solo manejador para todos los window.prompt de "Editar": responde en orden con la cola.
  const respuestas = [];
  const mensajesDialogo = [];
  const responderDialogo = async (dialog) => {
    mensajesDialogo.push(dialog.message());
    const valor = respuestas.shift();
    if (valor === undefined) await dialog.dismiss();
    else await dialog.accept(valor);
  };

  const fila = page.getByRole('row').filter({
    has: page.getByRole('cell', { name: sku, exact: true })
  });

  await page.goto('/');
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('heading', { name: 'Mi inventario' })).toBeVisible();

  page.on('dialog', responderDialogo);
  try {
    // Preparación: registrar el producto que se va a editar (12 / 5, "En orden").
    await page.getByLabel('Nombre del producto').fill(nombre);
    await page.getByLabel('Código SKU').fill(sku);
    await page.getByLabel('Cantidad', { exact: true }).fill('12');
    await page.getByLabel('Cantidad mínima').fill('5');
    intentoRegistro = true;
    await page.getByRole('button', { name: /Registrar producto/ }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Producto registrado correctamente' })).toBeVisible();
    await expect(fila.getByRole('cell')).toHaveText([nombre, sku, '12', '5', 'En orden', 'Editar']);

    // Caso correcto: cantidad 3 y mínimo 5 → queda "Bajo mínimo" (3 < 5).
    respuestas.push('3', '5');
    await fila.getByRole('button', { name: 'Editar' }).click();
    await expect(fila.getByRole('cell')).toHaveText([nombre, sku, '3', '5', 'Bajo mínimo', 'Editar']);
    expect(mensajesDialogo).toEqual([
      `Nueva cantidad para ${nombre}`,
      `Nueva cantidad mínima para ${nombre}`
    ]);

    // Caso límite: 5 y 5 está "En orden" (bajo mínimo es estrictamente menor).
    respuestas.push('5', '5');
    await fila.getByRole('button', { name: 'Editar' }).click();
    await expect(fila.getByRole('cell')).toHaveText([nombre, sku, '5', '5', 'En orden', 'Editar']);

    // Caso de error: cantidad negativa → mensaje visible y los datos no cambian.
    respuestas.push('-4', '5');
    await fila.getByRole('button', { name: 'Editar' }).click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'La cantidad debe ser un número entero mayor o igual a 0' })
    ).toBeVisible();
    await expect(fila.getByRole('cell')).toHaveText([nombre, sku, '5', '5', 'En orden', 'Editar']);

    // Recargar para comprobar que en la base de datos tampoco cambió.
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Mi inventario' })).toBeVisible();
    await expect(fila.getByRole('cell')).toHaveText([nombre, sku, '5', '5', 'En orden', 'Editar']);
    expect(respuestas).toEqual([]);
  } finally {
    page.off('dialog', responderDialogo);
    if (intentoRegistro) {
      const limpieza = await page.evaluate(async (skuPrueba) => {
        const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm');
        const supabase = createClient(window.SUPABASE_URL, window.SUPABASE_KEY);
        const { data, error } = await supabase.from('productos').delete().eq('sku', skuPrueba).select('id');
        return { eliminados: data?.length ?? 0, error: error?.message ?? null };
      }, sku);
      expect(limpieza.error).toBeNull();
      expect(limpieza.eliminados).toBe(1);
    }
  }
});
