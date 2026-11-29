---
name: pruebas-inventario
description: Reglas para escribir, revisar o corregir pruebas de Playwright de Mini Inventario (iniciar sesión, registrar, editar, borrar o filtrar productos, existencias bajas). Úsala siempre que se pida crear, cambiar o revisar una prueba, un spec o un test de Mini Inventario, aunque el pedido no mencione la skill.
---

# Pruebas de Mini Inventario con Playwright

Sigue estas reglas cada vez que escribas o cambies una prueba de esta aplicación. Si una regla no se puede cumplir, dilo en la respuesta y explica por qué.

## 1. Playwright en `tests/`
- Crea el archivo en `tests/<tema>.spec.mjs`. Playwright solo toma `**/*.spec.mjs` (`testMatch` en `playwright.config.mjs`); `tests/*.test.mjs` es de `node --test` y no debe mezclarse.
- Importa solo `@playwright/test` y módulos de Node (`node:crypto`). No agregues dependencias.
- `playwright.config.mjs` ya arranca la app con `webServer` y define `baseURL`: navega con `page.goto('/')`, nunca con una URL fija.
- Ejecuta primero solo la prueba nueva: `npx playwright test tests/<tema>.spec.mjs`. Después corre la suite completa: `npx playwright test` (Playwright) **y** `npm test` (`node --test`, que no ejecuta Playwright). Las dos deben quedar en verde.

## 2. Credenciales desde el entorno
- Lee `process.env.TEST_EMAIL` y `process.env.TEST_PASSWORD`. La configuración carga `.env` si existe; en CI llegan desde los secretos de GitHub.
- Si faltan, usa `test.skip(!email || !password, 'Faltan TEST_EMAIL o TEST_PASSWORD')` o lanza un error claro. **Nunca** escribas valores en el código, en comentarios ni en la salida.
- No abras, no imprimas y no copies el contenido de `.env`.
- Las trazas (`trace`) y capturas de Playwright pueden grabar la contraseña y el correo de prueba. Nunca subas `test-results/` ni `playwright-report/` con trazas al repositorio, y en CI ejecuta con `--trace=off` (como hace `.github/workflows/ci.yml`).
- Usa solo el usuario de `TEST_EMAIL`. No toques datos de otros usuarios de prueba.

## 3. SKU único por prueba
- Genera el SKU con `randomUUID()` de `node:crypto` y un prefijo que identifique la prueba, por ejemplo `` `PI-EDIT-${randomUUID()}` ``.
- Nunca reutilices un SKU fijo. El índice es único por usuario y no distingue mayúsculas: un SKU repetido hace fallar la prueba en la segunda ejecución.

## 4. Borrar todo lo creado
- Cada prueba crea sus propios datos y los borra en un bloque `finally`, aunque la prueba falle.
- Borra **solo** por el SKU que creó la prueba. Usa la sesión del navegador (RLS limita el borrado al usuario):
  ```js
  const limpieza = await page.evaluate(async (sku) => {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm');
    const supabase = createClient(window.SUPABASE_URL, window.SUPABASE_KEY);
    const { data, error } = await supabase.from('productos').delete().eq('sku', sku).select('id');
    return { eliminados: data?.length ?? 0, error: error?.message ?? null };
  }, sku);
  expect(limpieza.error).toBeNull();
  expect(limpieza.eliminados).toBe(1);
  ```
- Nunca borres con filtros amplios (por usuario, por prefijo o sin `eq`).

## 5. Selectores por rol o etiqueta
- Usa, en este orden: `getByRole` (con `name`), `getByLabel` y `getByText`. Ejemplos reales de la app:
  - `getByLabel('Correo electrónico')`, `getByLabel('Contraseña')`, `getByRole('button', { name: 'Ingresar' })`.
  - `getByLabel('Nombre del producto')`, `getByLabel('Código SKU')`, `getByLabel('Cantidad', { exact: true })`, `getByLabel('Cantidad mínima')`, `getByRole('button', { name: /Registrar producto/ })`.
  - Fila de un producto: `page.getByRole('row').filter({ has: page.getByRole('cell', { name: sku, exact: true }) })`.
  - Mensajes: `getByRole('alert')` para errores y `getByRole('status')` para avisos.
- Evita `#id`, clases CSS, XPath y posiciones (`nth`). Si no hay alternativa accesible, usa el selector mínimo y explica por qué en un comentario.
- No uses `page.waitForTimeout`. Confía en las aserciones con espera automática (`await expect(...)`).

## 6. Caso correcto y caso de error
- Toda prueba cubre **al menos** el camino correcto y **un** caso de error. Por ejemplo, un valor negativo o vacío, o un SKU repetido.
- En el caso de error, comprueba el mensaje que ve el usuario **y** que los datos no cambiaron.
- Reglas del negocio que deben respetarse:
  - Bajo mínimo = `cantidad < minimo`, estrictamente menor (con 5 y 5 está "En orden").
  - Cantidad y mínimo son enteros ≥ 0.
- Si la acción usa diálogos del navegador (`window.prompt`, `confirm`), registra **un solo** manejador `page.on('dialog', …)` **antes** del clic que los abre. Ese manejador responde en orden con una cola de valores y se quita con `page.off` al terminar. No registres varios `page.once` a la vez: todos recibirían el primer diálogo.

## Antes de terminar
- [ ] El archivo está en `tests/*.spec.mjs` y no contiene credenciales.
- [ ] El SKU es único y se borra en `finally`.
- [ ] Hay un caso correcto y un caso de error.
- [ ] Los selectores son por rol o etiqueta (o hay una justificación).
- [ ] Corriste la prueba nueva, `npx playwright test` y `npm test`, o explicaste por qué no.
- [ ] No hiciste commit sin que te lo pidan.
