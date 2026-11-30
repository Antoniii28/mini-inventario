# Incidente: el reporte HTML de Playwright publicaba la contraseña de prueba

**Detectado:** 30/11/2026, por el agente, al preparar el paquete final del Día 6 para Drive.
**Autorizó la corrección:** Luis (`dosientos77-web`), 30/11/2026.
**Rama de la corrección:** `fix/ci-reporte-seguro`.

## Qué pasaba
- El reporte HTML de Playwright guarda cada paso de la prueba con el texto que se escribió, por ejemplo `Fill "<contraseña>" getByLabel('Contraseña')`. Ese texto queda dentro de `index.html`, codificado en base64.
- CI subía `playwright-report/` como artefacto en **todas** las ejecuciones, no solo en las fallidas. `--trace=off` (Día 6) quitaba las trazas, pero no ese texto.
- El repositorio es público: cualquier usuario con sesión en GitHub podía descargar los artefactos.
- La copia del reporte guardada en `entregas/dia-06/reporte-playwright/index.html` tenía la contraseña **anterior**, ya rotada.
- **Corrección de una afirmación anterior:** la bitácora del Día 6 decía que el artefacto de la ejecución 3 "no contiene la contraseña, el correo ni la llave". Era falso. Aquella revisión comparó los bytes del ZIP sin abrir el contenido en base64 de `index.html`.

## Cómo se comprobó (sin imprimir valores)
Un detector local:
1. Abre cada ZIP, los ZIP anidados y los bloques base64.
2. Busca el texto escrito en el campo «Contraseña», campos `"password"` en las peticiones, y los valores actuales de `.env` comparados por bytes.
3. Solo imprime verdadero o falso.

Las copias descargadas se borraron al terminar.

## Artefactos eliminados (`gh api -X DELETE repos/Antoniii28/mini-inventario/actions/artifacts/<id>`)
Los 21 artefactos que existían contenían una contraseña: 11 la actual al 30/11 y 10 la anterior. Todos contenían también el correo de prueba. Las ejecuciones y sus registros se conservan, porque en los registros los secretos aparecen como `***`.

| # | Artefacto | Ejecución | Rama | Creado (UTC) | Resultado |
|---|---|---|---|---|---|
| 1 | `15340885168` | [46336834437](https://github.com/Antoniii28/mini-inventario/actions/runs/46336834437) | `docs/dia-06-cierre` | 2026-11-30T01:46:43Z | eliminado |
| 2 | `15338883301` | [46334397005](https://github.com/Antoniii28/mini-inventario/actions/runs/46334397005) | `demo/dia-09-falla` | 2026-11-30T01:22:04Z | eliminado |
| 3 | `15337940296` | [46329465899](https://github.com/Antoniii28/mini-inventario/actions/runs/46329465899) | `dia-07-skill` | 2026-11-30T00:33:10Z | eliminado |
| 4 | `15337655167` | [46328846188](https://github.com/Antoniii28/mini-inventario/actions/runs/46328846188) | `docs/estado-entregas` | 2026-11-30T00:26:28Z | eliminado |
| 5 | `15337517642` | [46329403173](https://github.com/Antoniii28/mini-inventario/actions/runs/46329403173) | `docs/estado-entregas` | 2026-11-30T00:31:58Z | eliminado |
| 6 | `15337230735` | [46328373444](https://github.com/Antoniii28/mini-inventario/actions/runs/46328373444) | `docs/dia-06-cierre` | 2026-11-30T00:21:48Z | eliminado |
| 7 | `15336961531` | [46328361722](https://github.com/Antoniii28/mini-inventario/actions/runs/46328361722) | `docs/dia-06-cierre` | 2026-11-30T00:21:33Z | eliminado |
| 8 | `15336749506` | [46329640387](https://github.com/Antoniii28/mini-inventario/actions/runs/46329640387) | `dia-07-skill` | 2026-11-30T00:34:27Z | eliminado |
| 9 | `15336446091` | [46326100623](https://github.com/Antoniii28/mini-inventario/actions/runs/46326100623) | `dia-07-skill` | 2026-11-29T23:58:20Z | eliminado |
| 10 | `15336162160` | [46326085952](https://github.com/Antoniii28/mini-inventario/actions/runs/46326085952) | `dia-07-skill` | 2026-11-29T23:58:08Z | eliminado |
| 11 | `15336029513` | [46328414229](https://github.com/Antoniii28/mini-inventario/actions/runs/46328414229) | `dia-07-skill` | 2026-11-30T00:22:06Z | eliminado |
| 12 | `15335954978` | [46326592718](https://github.com/Antoniii28/mini-inventario/actions/runs/46326592718) | `docs/estado-entregas` | 2026-11-30T00:10:51Z | eliminado |
| 13 | `15334689382` | [46324954680](https://github.com/Antoniii28/mini-inventario/actions/runs/46324954680) | `docs/dia-06-cierre` | 2026-11-29T23:45:13Z | eliminado |
| 14 | `15287820504` | [46205725543](https://github.com/Antoniii28/mini-inventario/actions/runs/46205725543) | `docs/estado-entregas` | 2026-11-29T00:18:40Z | eliminado |
| 15 | `15287505828` | [46204936503](https://github.com/Antoniii28/mini-inventario/actions/runs/46204936503) | `docs/estado-entregas` | 2026-11-29T00:08:54Z | eliminado |
| 16 | `15286698293` | [46204724143](https://github.com/Antoniii28/mini-inventario/actions/runs/46204724143) | `docs/dia-05-bitacora` | 2026-11-29T00:06:20Z | eliminado |
| 17 | `15286564032` | [46205020772](https://github.com/Antoniii28/mini-inventario/actions/runs/46205020772) | `dia-08-mcp` | 2026-11-29T00:10:04Z | eliminado |
| 18 | `15286101887` | [46202145891](https://github.com/Antoniii28/mini-inventario/actions/runs/46202145891) | `dia-09-render` | 2026-11-28T23:33:38Z | eliminado |
| 19 | `15242161035` | [46092041998](https://github.com/Antoniii28/mini-inventario/actions/runs/46092041998) | `dia-06-ci` | 2026-11-28T01:14:27Z | eliminado |
| 20 | `15241572960` | [46092826256](https://github.com/Antoniii28/mini-inventario/actions/runs/46092826256) | `dia-06-ci` | 2026-11-28T01:23:34Z | eliminado |
| 21 | `15241433652` | [46093052006](https://github.com/Antoniii28/mini-inventario/actions/runs/46093052006) | `dia-06-ci` | 2026-11-28T01:26:10Z | eliminado |

Después de borrar, `gh api repos/Antoniii28/mini-inventario/actions/artifacts` devuelve `total_count: 0`. Antes ya se había borrado el artefacto `15241299671` (Día 6, ver `artefacto-eliminado.txt`).

### Artefactos nuevos después de la limpieza
Mientras se preparaba esta corrección, dos ramas que todavía usan el flujo anterior volvieron a publicar el reporte HTML. El detector los marcó con credencial y se eliminaron:

| Artefacto | Ejecución | Rama | Creado (UTC) | Resultado |
|---|---|---|---|---|
| `15340658099` | [46337809722](https://github.com/Antoniii28/mini-inventario/actions/runs/46337809722) | `dia-10-incidente` | 2026-11-30T01:56:53Z | eliminado |
| `15340288014` | [46337961519](https://github.com/Antoniii28/mini-inventario/actions/runs/46337961519) | `docs/estado-entregas` | 2026-11-30T01:58:34Z | eliminado |

En total se eliminaron 23 artefactos el 30/11. Al terminar, solo quedan 3, todos `resultado-playwright-junit` del flujo corregido y revisados sin credenciales. **Mientras el PR #29 no esté en `main`, cualquier push a una rama con el flujo anterior vuelve a publicar la contraseña.**

## Historial de Git (riesgo que sigue abierto)
- Se revisaron todos los blobs de todas las ramas locales y remotas con el mismo detector. Solo `entregas/dia-06/reporte-playwright/index.html` (blob `b76590376b`, agregado en el commit `789ff92`) contiene una contraseña: la **anterior**, que José ya rotó y que ya no funciona, junto con el correo de prueba. La contraseña actual no aparece en ningún commit.
- Esta rama quita el archivo de los archivos actuales, pero **sigue accesible en el historial** (en GitHub, abriendo el commit `789ff92` o el blob). Para borrarlo del historial habría que reescribirlo con `git filter-repo` y `push --force` en todas las ramas, y GitHub conserva una caché. **No se hizo:** requiere la autorización de José y de Luis. Como esa contraseña ya no sirve, el riesgo que queda es la exposición del correo de prueba.

## Corrección en CI
- **`playwright.config.mjs`:** con `CI=true`, el reporte es `list` y `junit` (en `resultados-ci/junit.xml`), sin HTML. También quedan en `off` las trazas, las capturas y el video. Localmente se conserva el HTML, en carpetas que están en `.gitignore`.
- **`.github/workflows/ci.yml`:**
  - Ya no publica `playwright-report/`.
  - Un paso nuevo revisa el resultado antes de publicar. Si encuentra un reporte HTML, trazas, capturas o videos, o si `junit.xml` contiene la contraseña, el correo o la llave, falla y no publica nada.
  - Solo se sube `junit.xml` revisado.
- **Verificación local antes de cualquier ejecución en GitHub:**
  - Con `CI=1`, una ejecución en verde (4 passed) y una en rojo provocada con un spec temporal que no se subió: `junit.xml` no contiene ninguna credencial.
  - El paso de revisión, simulado con los valores reales de `.env`: pasa con el resultado limpio y bloquea (código 1) si se inserta la contraseña o aparece un reporte HTML.
  - `actionlint` sin errores.

## Verificación en GitHub Actions (PR #29)
- Ejecución [46338075960](https://github.com/Antoniii28/mini-inventario/actions/runs/46338075960): todos los pasos en `success`. Playwright: 4 passed. El paso de revisión imprimió "Resultado revisado: sin credenciales."
- El artefacto `15340463568` (`resultado-playwright-junit`, 454 bytes) contiene solo `junit.xml`. Se descargó y se revisó con el detector: sin contraseña, sin correo y sin llave. La copia descargada se borró.

## Pendiente
- [ ] **José:** revisar y aprobar el PR de esta rama antes que los demás PR. Las ramas sin esta corrección (por ejemplo `dia-08-mcp`, `dia-09-render` y `dia-10-incidente`) siguen usando el flujo anterior y volverían a publicar el reporte HTML si reciben un push. Antes de subir algo a ellas, hay que traer `main` con la corrección.
- [ ] **José:** volver a cambiar la contraseña de `pchifus.prueba2` y actualizar `TEST_PASSWORD`, después de que se fusione esta corrección: la contraseña actual estuvo expuesta en los artefactos de la tabla.
- [ ] **José y Luis:** decidir si se reescribe el historial para quitar el blob `b76590376b`.
