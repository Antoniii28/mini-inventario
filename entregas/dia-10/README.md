# Bitácora — Día 10 · Resuelve un incidente de principio a fin

**Equipo:** Pchifus
**Responsable:** Jose Antonio Flores Cuamatzi (`Antoniii28`), con el agente (Claude Code)
**Rama:** `dia-10-incidente` (fusionada en `ba7ed4c`) · **Issue:** [#27](https://github.com/Antoniii28/mini-inventario/issues/27) · **Pull Request:** [#28](https://github.com/Antoniii28/mini-inventario/pull/28)
**URL pública:** https://mini-inventario-j806.onrender.com
**Instrucciones oficiales:** [`docs/actividades-oficiales/dia-10/GUIA.md`](../../docs/actividades-oficiales/dia-10/GUIA.md)

## 1. Reporte elegido y por qué
La guía da el reporte «Pude guardar un producto con cantidad -5…» y añade: *«Si tu app ya lo bloquea, usa este reporte: Pude registrar dos productos con el mismo SKU»*.
- En producción (30/11, sección 3), el reporte 1 **está bloqueado**: la web rechaza -5 al registrar y al editar, sin llegar a enviar la petición, y la base tiene `CHECK (cantidad >= 0)` desde el Día 4.
- Por eso se usa el **reporte 2**. Se reprodujo en producción **solo con la interfaz**, sin desactivar validaciones ni escribir directo en la base: con caracteres invisibles o espacios Unicode se pueden guardar dos SKU que se ven idénticos.

## 2. Hipótesis de Jose antes de investigar (paso 1 oficial)
Texto escrito por Jose el 30/11/2026, copiado sin cambios:
> Creo que el sistema ya cuenta con protecciones para impedir que se registren productos con cantidades negativas, tanto mediante las validaciones de la aplicación como mediante restricciones en la base de datos. Sin embargo, es necesario comprobar que estas protecciones funcionan correctamente en producción y que no existe otra vía para guardar cantidades incorrectas.

**Resultado:** la hipótesis se confirmó para las cantidades negativas. Al buscar «otra vía» con el reporte 2 apareció un hueco real en los SKU.

## 3. Reproducción en producción e investigación (paso 2)
Prueba con Playwright (Edge) en la URL pública, el 30/11/2026 a las 01:47 UTC, con el usuario de prueba `prueba2`. Todo lo creado se borró después: quedaron 0 residuos.

| Caso | Resultado | Captura |
|---|---|---|
| Registrar con cantidad -5 | ❌ Rechazado por la web: "La cantidad debe ser un número entero mayor o igual a 0" | [`01`](capturas/01-prod-registro-cantidad-negativa.png) |
| Editar un producto a -5 | ❌ Rechazado; la fila no cambia | [`02`](capturas/02-prod-edicion-cantidad-negativa.png) |
| Mismo SKU exacto, en minúsculas o con espacios en los extremos | ❌ "Ya tienes un producto con ese SKU" (409) | [`03`](capturas/03-prod-sku-repetido-rechazado.png) |
| `D10-DUP-…` + espacio de ancho cero (U+200B) | ✅ **Se guardó**: la lista muestra dos `D10-DUP-93DA3275` iguales | [`04`](capturas/04-prod-sku-duplicado-visible.png) |
| `D10 ESP …` con espacios de no separación (U+00A0) | ✅ **Se guardó**: la lista muestra dos `D10 ESP 93DA3275` iguales | [`04`](capturas/04-prod-sku-duplicado-visible.png) |

**Causa, respaldada por datos y logs** ([`evidencias/00-reproduccion-produccion.txt`](evidencias/00-reproduccion-produccion.txt)):
- **Base de datos:** el índice único `(user_id, lower(sku))` compara el texto tal cual. `ARR-001` y `ARR-001` + U+200B son cadenas distintas.
- **Web:** `validateProduct` solo aplicaba `trim()`, que no quita U+200B ni convierte el NBSP interno.
- **Logs de Supabase** (`edge_logs`): los repetidos visibles dieron `POST 409` y las variantes invisibles `POST 201`. Los intentos con -5 no generaron ninguna petición.
- **Logs de Render:** sin errores; el servidor solo sirve archivos estáticos.
- **Datos previos:** 0 cantidades negativas, 0 duplicados y 0 SKU con espacios o invisibles.

## 4. Issue (paso 3)
[#27](https://github.com/Antoniii28/mini-inventario/issues/27), creado con `gh issue create`. Incluye los pasos para reproducir, la causa y los criterios de aceptación.

## 5. Primero la prueba (paso 4)
- `tests/sku-duplicado-invisible.spec.mjs` (Playwright):
  - **Caso correcto:** guarda los dos SKU originales.
  - **Casos de error:** las variantes con U+200B y con NBSP deben rechazarse con "Ya tienes un producto con ese SKU" y no crear filas, también después de recargar.
  - Usa SKU únicos y borra los SKU exactos en `finally`.
- `tests/sku.test.mjs` (`node --test`): 6 pruebas de `normalizeSku`.
- **En rojo antes de corregir** ([`evidencias/01-prueba-roja.txt`](evidencias/01-prueba-roja.txt), commit `9aebd3d`): 6/6 pruebas unitarias fallan y Playwright **1 failed**, justo en el caso de U+200B, porque no aparece el aviso de SKU repetido.

## 6. Corrección en la web y en la base (paso 5)
- **Web** (`public/logic.mjs`): nueva función `normalizeSku()`, que se usa en `validateProduct`. Hace cuatro cosas:
  1. Aplica la normalización NFKC.
  2. Quita los caracteres invisibles de formato.
  3. Convierte cualquier espacio Unicode en un espacio normal.
  4. Recorta los extremos.

  Así, una variante invisible se convierte en el SKU existente y el índice único la rechaza (409).
- **Base** (migración `20261130015320_sku_forma_canonica`, aplicada con el MCP de Supabase **después de la aprobación de Jose**): agrega la restricción `productos_sku_canonico_check`, que exige esa misma forma canónica aunque alguien use la API directa. El SQL completo está en [`supabase/migrations/20261130015320_sku_forma_canonica.sql`](../../supabase/migrations/20261130015320_sku_forma_canonica.sql).
- **Filas incorrectas:**
  - Antes de aplicar: **0 de 7** incumplían la regla y había 0 duplicados, así que no hubo que modificar ni borrar datos.
  - Antes, en solo lectura, la regla se probó con 11 ejemplos: acepta `ARR-001`, `ARR 001` y `CAFÉ-Ñ1`, y rechaza 8 variantes.
- **Verificación en la base** ([`evidencias/03-restriccion-bd.txt`](evidencias/03-restriccion-bd.txt)):
  - Una inserción directa por la API con U+200B o NBSP da **`23514`** (`productos_sku_canonico_check`).
  - El SKU canónico de control se acepta y se borró después.
- **En verde después** ([`evidencias/02-prueba-verde.txt`](evidencias/02-prueba-verde.txt)): `npm test` 19/19 y Playwright **5 passed**.

## 7. Publicar y verificar (paso 6)
- **CI:** [#28](https://github.com/Antoniii28/mini-inventario/pull/28) cierra #27 y tuvo el CI en verde con el flujo seguro del PR #29.
  - La ejecución [46344505563](https://github.com/Antoniii28/mini-inventario/actions/runs/46344505563) (`c16f491`) dio `npm test` 19/19 y Playwright 5 passed.
  - Solo se publicó `resultado-playwright-junit`, revisado sin credenciales.
- **Revisión:** Luis (`dosientos77-web`) aprobó el PR el 30/11 a las 03:19 UTC, sobre `c16f491`.
- **Fusión:** se hizo con *squash* el 30/11 a las 03:27 UTC.
  - El commit en `main` es `ba7ed4c`, y #27 se cerró solo.
  - Los commits en rojo (`9aebd3d`) y de corrección (`9ad72af`) siguen visibles en la pestaña *Commits* del PR #28.
- **Despliegue (MCP de Render, solo lectura):** Render desplegó `ba7ed4c` con `dep-dc6eqajrjlhs739vepr0`, disparado por `new_commit`, y quedó `live` a las 03:27:57 UTC. El `/logic.mjs` público ya incluye `normalizeSku`.
- **El caso se repitió en la URL pública** (30/11, 03:28 UTC, con Playwright solo por la interfaz y con `prueba2`). Detalle en [`evidencias/04-verificacion-produccion.txt`](evidencias/04-verificacion-produccion.txt).

| Caso | Resultado | Captura |
|---|---|---|
| SKU normal `D10-FIN-…` y SKU con espacio normal `D10 FIN …` | ✅ Se guardan (caso correcto) | [`07`](capturas/07-prod-final-lista-sin-duplicados.png) |
| Mismo SKU exacto | ❌ "Ya tienes un producto con ese SKU" | — |
| Mismo SKU + U+200B al final | ❌ "Ya tienes un producto con ese SKU" | [`05`](capturas/05-prod-final-ancho-cero-rechazado.png) |
| Mismo SKU con U+00A0 en lugar de espacios | ❌ "Ya tienes un producto con ese SKU" | [`06`](capturas/06-prod-final-nbsp-rechazado.png) |
| Mismo SKU con U+200B en medio | ❌ "Ya tienes un producto con ese SKU" | — |
| Al recargar | Solo 2 filas nuevas, sin duplicados visibles | [`07`](capturas/07-prod-final-lista-sin-duplicados.png) |
| Inserción directa por la API con U+200B o U+00A0 | ❌ `23514` (`productos_sku_canonico_check`) | — |

- **Limpieza:** se borraron por SKU exacto las 2 filas creadas.
- **Consulta en solo lectura después de la limpieza:**
  - 0 residuos `D10`;
  - 7 filas en total, las mismas que antes;
  - 0 cantidades negativas y 0 duplicados;
  - la restricción sigue `convalidated = true`.

## 8. Cierre del ciclo (paso 7) — lo escribe Jose
> ⚠️ **BORRADOR PENDIENTE DE VALIDACIÓN DE JOSE.** Jose redactó este texto el 30/11/2026 como borrador. Todavía no lo confirma como su reflexión definitiva. Cuando lo valide (o lo corrija), se quita este aviso.

- **¿Qué aprendió el sistema?** Aprendí que no basta con comparar los SKU tal como se escriben, porque pueden existir caracteres invisibles que provoquen productos duplicados. Es necesario normalizar los datos antes de guardarlos y validar que sean únicos.
- **¿Cuál sería el siguiente requisito?** Implementar validaciones adicionales en los datos de los productos para mantener la integridad de la información y evitar inconsistencias en el inventario.
- **¿Qué delegaría a un agente y qué seguiría revisando personalmente?** Delegaría al agente la ejecución de pruebas automatizadas, la detección de errores y las revisiones iniciales del código. Personalmente seguiría revisando los cambios importantes, la seguridad de los datos y el comportamiento del sistema en producción.

## 9. Prompts clave
- Los prompts oficiales del Día 10 (investigación y corrección), adaptados al reporte 2: [`GUIA.md`](../../docs/actividades-oficiales/dia-10/GUIA.md) §5.
- Instrucción de Jose (30/11): «Si permite elegir un incidente, selecciona uno adecuado para Mini Inventario y desarrolla la actividad completa de acuerdo con la rúbrica. […] No inventes instrucciones del profesor ni resultados de pruebas.»
- Antes de investigar, el agente le pidió a Jose su hipótesis; está en la sección 2.

## 10. Error o mala decisión de la IA
1. **Conclusión prematura del 27/11:** el agente concluyó que el reporte 2 "no se reproduce desde la web" porque la web aplica `trim()`. Solo había pensado en los espacios de los extremos.
   - **Cómo se detectó:** al reproducir en producción el 30/11 se probaron caracteres que `trim()` no quita (U+200B) y espacios internos Unicode (NBSP). Los dos se guardaron.
   - **Lección:** comprobar en producción antes de declarar algo "no reproducible".
2. **Escapes de la migración:** se esperaba que la restricción guardara el texto `​` y Postgres mostró los caracteres reales. El agente no lo dio por bueno: leyó uno por uno los puntos de código de la restricción guardada y confirmó que son exactamente los del archivo. La evidencia está en `03-restriccion-bd.txt`.

## 11. Comandos y herramientas aprobados y rechazados
- **Aprobado por Jose:** aplicar la migración `sku_forma_canonica` (0 filas afectadas).
- **Aprobado:** inserción de verificación por la API **después** de la migración, esperando el rechazo. Solo el SKU canónico de control se guardó, y se borró de inmediato.
- **Rechazado:** insertar datos inválidos directo en producción para "fabricar" el incidente, y quitar validaciones o restricciones. La reproducción se hizo solo con la interfaz.
- **Rechazado:** borrar por prefijo. La limpieza se hizo siempre por SKU exacto.
- **Pedido por Jose (30/11, después del PR #29):** volver a rotar la contraseña de `prueba2` y actualizar el secreto `TEST_PASSWORD`.
  - El valor nunca se imprimió: pasó a `gh secret set` por la entrada estándar.
  - Se comprobó que la contraseña nueva funciona y que la anterior se rechaza (`invalid_credentials`).
  - El secreto se actualizó a las 02:58:40 UTC y el CI posterior inició sesión con él.
  - Las pruebas solo se ejecutaron después de integrar el flujo seguro.

## 12. Cómo se comprobó
- **Producción:** reproducción con Playwright en la URL pública, cruzada con los logs de Supabase y los de Render. Después de desplegar, se repitió el caso en la misma URL y se rechazó (sección 7).
- **Base de datos:** consultas en solo lectura antes y después, la definición exacta de la restricción y una prueba de inserción por la API.
- **Pruebas:** rojo (`9aebd3d`) y luego verde (19/19 y 5/5), todas con `--trace=off`.
- **Datos:** 0 residuos `D10` en la base después de cada ejecución.
