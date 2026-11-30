# Día 7 — Enséñale a tu agente cómo trabaja tu proyecto

**Proyecto:** Mini Inventario
**Equipo:** Pchifus
**Responsable:** Luis Ángel Osorio Galicia (`dosientos77-web`)
**Rama:** `dia-07-skill`
**Issue:** [#13](https://github.com/Antoniii28/mini-inventario/issues/13)
**Pull Request:** [#26](https://github.com/Antoniii28/mini-inventario/pull/26)
**Fecha:** 29 de noviembre de 2026

> ✅ **Prueba con skill ejecutada el 29/11/2026 (hora de México), después de que José confirmó la rotación de la contraseña:** `tests/editar-producto.spec.mjs` **pasó en el primer intento y sin cambios en el código** (1 passed, 5.2 s). Suite completa: `npm test` 13/13 y `npx playwright test` 5/5; 0 productos de prueba residuales. Ver [`evidencias/prueba-con-skill-ejecucion.txt`](evidencias/prueba-con-skill-ejecucion.txt).

---

## 1. Qué se entrega

| Archivo | Para qué |
|---|---|
| [`.claude/skills/pruebas-inventario/SKILL.md`](../../.claude/skills/pruebas-inventario/SKILL.md) | Skill con las 6 reglas oficiales para las pruebas de Playwright de Mini Inventario |
| [`.claude/agents/revisor-pr.md`](../../.claude/agents/revisor-pr.md) | Subagente revisor de solo lectura (`tools: Read, Grep, Glob, Bash`, sin `Edit` ni `Write`) |
| [`evidencias/sin-skill.spec.mjs`](evidencias/sin-skill.spec.mjs) · [`sesion-1-sin-skill.md`](evidencias/sesion-1-sin-skill.md) | Prueba generada **sin** skill y su sesión |
| [`evidencias/con-skill.spec.mjs`](evidencias/con-skill.spec.mjs) · [`sesion-2-con-skill.md`](evidencias/sesion-2-con-skill.md) | Prueba generada **con** skill y su sesión |
| [`evidencias/revisor-pr-salida.md`](evidencias/revisor-pr-salida.md) · [`revisor-pr-git-status.md`](evidencias/revisor-pr-git-status.md) | Hallazgos del subagente y `git status` antes y después |

---

## 2. Las dos conversaciones limpias

| | Sesión 1: sin skill | Sesión 2: con skill |
|---|---|---|
| Prompt (idéntico) | `Escribe una prueba de Playwright para editar un producto` | `Escribe una prueba de Playwright para editar un producto` |
| Quién la abrió | **Luis**, con `claude` en una terminal nueva (`entrypoint: cli`, modo auto) | **El agente principal, a pedido de Luis**, como proceso nuevo `claude -p` (`entrypoint: sdk-cli`) |
| Id de sesión | `f7c5a83d-69ad-47ec-869c-730411aeeda6` | `7c5910d0-b8b7-4192-a5cf-6dd1b48f779c` |
| Fecha (UTC) | 29/11 23:47–23:48 | 29/11 23:51 |
| Modelo | `claude-opus-5-5` | `claude-opus-5-5` |
| ¿Existía la skill? | No (`ls .claude/skills` sin `pruebas-inventario`) | Sí. **Primera acción: `Skill → pruebas-inventario`** |
| Herramientas | Bash, Write (modo auto) | Read, Glob, Grep, Write, Edit, Skill; **sin Bash** y con `.env` bloqueado |
| ¿Ejecutó la prueba? | Sí: `npx playwright test tests/editar-producto.spec.mjs` → **pasó (4.8 s)** | En la sesión no (sin terminal; lo declaró). Después la ejecutó el agente principal sin cambios → **pasó (5.2 s)** |
| Archivo | Copiado a la bitácora y **descartado** de `tests/` | Guardado como evidencia e **integrado sin cambios** en `tests/editar-producto.spec.mjs` (mismo SHA-256 `8b045011…`) |

**Notas del equipo:**
- La sesión 2 no la abrió Luis a mano. Luis pidió que, si se podía iniciar una sesión independiente de forma verificable, la iniciara el agente. Es un proceso aparte con su propia transcripción y no arrastra contexto de esta conversación.
- La sesión 2 corrió sin `Bash` para no usar la contraseña de prueba, que está pendiente de rotar (incidente del Día 6). Por eso no ejecutó la prueba. La sesión 1 sí la ejecutó, porque el modo auto lo aprobó sin preguntar.
- La sesión 1 leyó `docs/actividades-oficiales/dia-07/` y supo que era el pedido "sin skill". Aun así, generó código sin las reglas de la skill.

---

## 3. Código generado SIN skill (sesión 1)

```js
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
```

## 4. Código generado CON skill (sesión 2)

```js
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
```

---

## 5. Comparación

| Regla de la skill | Sin skill | Con skill |
|---|---|---|
| 1. Playwright en `tests/` | ✅ `tests/editar-producto.spec.mjs` | ✅ mismo nombre y ruta |
| 2. Credenciales del entorno | ✅ `process.env`; si faltan, lanza un error | ✅ `process.env`; si faltan, `test.skip` con motivo |
| 3. SKU único | ✅ `D7-EDIT-<uuid>` | ✅ `PI-EDIT-<uuid>` |
| 4. Borrar lo creado | ✅ `finally`, borra por SKU y exige 1 fila | ✅ igual, y además quita el manejador de diálogos en `finally` |
| 5. Selectores por rol o etiqueta | ⚠️ Parcial: usa `#product-list tr`, `#list-error` y columnas por posición (`.nth(2)`, `.nth(3)`) | ✅ Todo por rol o etiqueta: `getByRole('row')`, `getByRole('cell')`, `getByRole('alert')` y `getByRole('status')`; compara la fila completa con `toHaveText([...])` |
| 6. Caso correcto y caso de error | ✅ correcto (3/6), error (-1) y cancelar | ✅ correcto (3/5), **límite 5/5 = "En orden"** (regla DT-1) y error (-4) |

**Qué mejoró con la skill:**
1. **Selectores:** desaparecen los `#id` y las posiciones `nth`. Si cambia el orden de las columnas, la prueba sin skill se rompe y la de la skill no.
2. **Diálogos:** la skill pide un único manejador con una cola de respuestas, que se quita en `finally`. La versión sin skill ponía un `expect` dentro del manejador del evento y lo quitaba solo cuando la cola se vaciaba. Si el diálogo de cancelar no llegaba, el manejador quedaba registrado.
3. **Cobertura:** la versión con skill agrega el caso límite 5/5, comprueba el texto de los dos `prompt` y recarga la página para confirmar que el dato tampoco cambió en la base.
4. **Mensajes:** verifica el aviso "Producto registrado correctamente" (`role="status"`) antes de editar.

**Qué sigue mal o sin comprobar:**
1. ~~La versión con skill no se ejecutó.~~ **Resuelto:** se ejecutó después de la rotación de la contraseña y pasó sin cambios (5.2 s), con 0 residuos. Antes solo estaba validada estáticamente (`node --check`, `--list` y revisión contra `public/app.js`).
2. `test.skip` cuando faltan credenciales puede **ocultar** en CI un secreto mal configurado: la prueba saldría "skipped" en vez de fallar.
3. Las dos versiones importan `supabase-js` desde el CDN para limpiar. Copian el patrón de las pruebas del Día 5 y dependen de la red.
4. Es una sola prueba larga con varios casos. Si falla el primero, no se evalúan los siguientes.

**Cuánto se corrigió:** **0 líneas** en ambas versiones. Ninguna se editó después de generarse. El cambio entre versiones lo produjo solo la skill (`diff`: 53 líneas agregadas y 74 eliminadas).

---

## 6. Subagente `revisor-pr`

- **Formato:** `.claude/agents/revisor-pr.md` con `name`, `description` y `tools: Read, Grep, Glob, Bash`, sin `Edit` ni `Write`. Las instrucciones limitan `Bash` a `git diff`, `log`, `show`, `status` y `ls-files`, y prohíben abrir `.env`.
- **Ejecución:** sesión independiente `669b9c79-f237-47c9-83c1-c3345e43b694` con el pedido **«Usa el subagente revisor-pr para revisar esta rama»**. La sesión delegó en `Agent → revisor-pr`, que usó solo `git log`, `git diff`, `git show` y `git ls-files`, además de `Read` y `Grep`.
- **`git status`:** `nothing to commit, working tree clean` antes y después, con el mismo `HEAD` (`aa44b7e`). `find -newer` no encontró archivos modificados durante la ejecución.

### Hallazgos y cómo se atendieron

| # | Gravedad | Archivo | Hallazgo (resumen) | Atención |
|---|---|---|---|---|
| 1 | Media | `evidencias/con-skill.spec.mjs` | La prueba no está en `tests/`, así que CI no la ejecuta, y no consta que se haya ejecutado | **Corregido** después de la rotación de la contraseña: integrada sin cambios en `tests/editar-producto.spec.mjs`, ejecutada en verde (local, 5/5) y ahora la corre GitHub Actions en el PR #26. Antes se había aplazado para no usar la contraseña expuesta |
| 2 | Baja | `evidencias/sin-skill.spec.mjs` | `#id`, `nth` y manejadores de diálogo | **No aplica:** es la evidencia "sin skill"; se documenta en §5 |
| 3 | Baja | `SKILL.md` | Pide `npm test`, que no ejecuta Playwright | **Corregido** (`8c8dc46`): exige `npx playwright test` y `npm test` |
| 4 | Baja | `SKILL.md` | No advierte que las trazas graban credenciales | **Corregido** (`8c8dc46`): regla sobre `test-results/`, `playwright-report/` y `--trace=off` |
| 5 | Baja | Rama | `dia-07-skill` no sigue `feature/`, `fix/` o `docs/` de `CLAUDE.md` | **No aplica:** la actividad oficial exige el nombre `dia-07-skill` (gana la actividad oficial) |
| 6 | Baja | `entregas/dia-07/`, `CONTEXTO_COMPARTIDO.md` | Falta este README; el Día 7 figura como "Pendiente" | **Corregido** con este README. `CONTEXTO_COMPARTIDO.md` no se toca aquí, porque lo actualiza José en el PR #19 y se evitan conflictos |
| 7 | Info | `entregas/dia-06/reporte-playwright/index.html` | Cadena `eyJ…`, posible JWT | **Falso positivo verificado:** está dentro del bloque base64 que Playwright incrusta, no tiene los 3 segmentos de un JWT y decodificada es binario. Además, el reporte no contiene la contraseña, el correo ni la llave |
| 8 | Info | `revisor-pr.md` | `Bash` sin restricción técnica; el "solo lectura" depende de las instrucciones | **Aceptado como limitación:** el campo `tools` de un subagente lista herramientas completas. La lectura se garantiza con las instrucciones, sin `Edit` ni `Write`, y se comprobó con `git status` |

---

## 7. Prompts clave

- Los oficiales del pedido y del subagente, textuales en §2 y §6.
- Prompt de Luis al agente principal (29/11), extracto textual:
  > C. Segunda prueba con skill […] La segunda generación debe realizarse en una conversación limpia distinta, con la skill disponible. Si puedes iniciar una sesión independiente de Claude Code de forma auténtica y verificable, manteniendo el mismo prompt y sin arrastrar contexto de esta conversación, hazlo y documenta el procedimiento.
  >
  > D. Crear el subagente revisor-pr […] Configúralo correctamente para que sea exclusivamente de solo lectura.
- La skill y el subagente no se pidieron con los prompts oficiales 2 y 3 en una sesión aparte. Los escribió el agente principal siguiendo esas mismas reglas (ver `GUIA.md` §5).

## 8. Error o mala decisión de la IA

1. **Sesión 1:** ejecutó la prueba contra Supabase sin preguntar, porque estaba en modo auto. Lo hizo con la contraseña de prueba expuesta el Día 6 y todavía sin rotar. Se detectó al revisar su transcripción (`Bash — npx playwright test tests/editar-producto.spec.mjs`).
2. **Primera versión de la skill (agente principal):** recomendaba registrar varios `page.once('dialog')`. Con los dos `prompt` seguidos de "Editar", los dos manejadores reciben el primer diálogo. Se detectó al revisar `public/app.js` antes de usar la skill y se corrigió a un solo manejador con cola.
3. **Skill:** omitía `npx playwright test` en la verificación final y no advertía sobre las trazas (hallazgos 3 y 4 del subagente).

## 9. Comandos y herramientas aprobados y rechazados

- **Rechazado:** `Bash` en la sesión 2 y ejecutar Playwright contra Supabase en esta rama, mientras la contraseña de prueba no se rote.
- **Rechazado:** `Write` y `Edit` para el subagente (`--disallowedTools Write Edit`); solo se permitió `Bash(git diff|status|log|show|ls-files:*)`.
- **Aprobado:** descartar `tests/editar-producto.spec.mjs` de la sesión 1 después de guardar su copia (SHA-256 `84b20893…`).

## 10. Cómo lo comprobé

- `npm test` → 13/13 en verde (no necesita credenciales).
- `node --check` y `npx playwright test --list` sobre la prueba con skill → sin errores; Playwright la lista.
- La skill se activó sola por su descripción: la sesión 2 la cargó como primera acción, sin que el prompt la mencionara.
- Subagente: `git status` limpio antes y después y `find -newer` vacío.
- Búsqueda de secretos: ningún archivo de `entregas/dia-07/` contiene la contraseña, el correo ni la llave.
- `npx playwright test tests/editar-producto.spec.mjs --trace=off` → 1 passed (5.2 s); `npx playwright test --trace=off` → **5 passed**; consulta de solo lectura con la sesión de `prueba2` → 0 productos `PI-EDIT-`, `D7-EDIT-` y `D5-` residuales. Se ejecutó con `--trace=off` para no grabar credenciales. Antes de la rotación no se ejecutó nada con la contraseña expuesta.
- **GitHub Actions (PR #26, ejecución `46329465899`):** `npm test` 13/13 y Playwright **5 passed**, incluida `editar-producto.spec.mjs`, con el secreto ya rotado → [`evidencias/ci-pr26.txt`](evidencias/ci-pr26.txt).

## 11. Pendientes

- [x] José rotó la contraseña de `pchifus.prueba2` y actualizó `TEST_PASSWORD` (confirmado por José a Luis el 30/11; secreto actualizado a las 00:09 UTC según `gh secret list`). José verificó que la contraseña anterior ya no funciona.
- [x] Prueba con skill integrada en `tests/editar-producto.spec.mjs` y ejecutada en verde (hallazgo 1).
- [ ] Revisión de José y merge del PR.
- [ ] Subir la carpeta a Drive.
