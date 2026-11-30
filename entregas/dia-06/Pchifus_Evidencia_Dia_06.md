# Pchifus · Evidencia Día 6

> **Estado: EN REVISIÓN (PR #25).** Datos reales al 30/11/2026. PR #23 fusionado. José confirmó la primera rotación de la contraseña de prueba. El 30/11 se descubrió que el reporte HTML también publicaba la contraseña (README §7, error 3): se eliminaron los 21 artefactos y la corrección está en el PR #29. Pendientes: revisión de los PR #29 y #25 (José), **segunda rotación** de la contraseña (José) y subida a Drive (Luis).

| Campo | Valor |
|---|---|
| Actividad | Día 6 · Automatiza las pruebas con GitHub Actions |
| Responsable real (hace y sube la entrega) | Luis Angel Osorio Galicia (`dosientos77-web`) |
| Issue | [#12](https://github.com/Antoniii28/mini-inventario/issues/12) |
| Pull Request | [#23](https://github.com/Antoniii28/mini-inventario/pull/23) (fusionado) · cierre de la bitácora: [#25](https://github.com/Antoniii28/mini-inventario/pull/25) |
| Bitácora | [`entregas/dia-06/README.md`](README.md) |
| Subido a Google Drive | ☐ No. Lo marca el responsable **solo después** de subirlo |

## Qué pide el profesor (texto oficial)
Enlace al pull request, con capturas y `entregas/dia-06/README.md`.

La bitácora debe incluir:
- [x] Los prompts clave que usaste (README §9).
- [x] Un error o una mala decisión de la IA, y cómo lo detectaste (README §7).
- [x] Un comando o herramienta que aprobaste o rechazaste, y por qué (README §8).
- [x] Cómo comprobaste que funciona (README §10).

## Archivos para la carpeta de Drive `Pchifus_Dia_06`
- [x] Este archivo (`Pchifus_Evidencia_Dia_06.md`) con el enlace al PR.
- [x] `README.md` (bitácora con la causa de la falla explicada por Luis en la sección 6)
- [x] Captura del PR en verde: `capturas/01-verde.png` y `01-verde-run.png`
- [x] Captura del mismo PR en rojo: `capturas/02-rojo.png` y `02-rojo-run.png`
- [x] Captura del mismo PR en verde otra vez: `capturas/03-verde.png` y `03-verde-run.png`
- [x] Registros de `gh` (`evidencias/ci-1-verde.txt`, `ci-2-rojo.txt` y `ci-3-verde.txt`) (el reporte HTML se retiró porque contenía la contraseña anterior)
- [x] Comprobación de que se eliminó el artefacto con la traza: `evidencias/artefacto-eliminado.txt`
- [x] Registro del incidente del reporte HTML y de los 21 artefactos eliminados: `evidencias/incidente-reporte-html.md`

## Revisión contra la rúbrica oficial (antes de subir)
- [x] **Flujo de CI** (25 pts): `pull_request` hacia `main`, `ubuntu-latest`, Node 22, `npm ci`, Chromium, pruebas y artefacto.
- [x] **Secretos** (15 pts): 4 secretos en GitHub, ninguno en el código. Incidentes del artefacto y del reporte HTML corregidos (README §7, PR #29). Falta la segunda rotación de la contraseña (José).
- [x] **Rojo y verde** (20 pts): PR #23, ejecuciones 46092041998 ✅, 46092373479 ❌ y 46092826256 ✅.
- [x] **Diagnóstico** (20 pts): el agente usó `gh`, y Luis explica la causa con sus palabras (README §6).
- [x] **Bitácora** (20 pts): prompts, errores de la IA, comandos aprobados y rechazados, y comprobación.

## Verificación final
- [x] El PR está fusionado en `main` y el enlace funciona (#23, merge `b97bf66`, por José).
- [x] Ningún archivo o captura del repositorio muestra contraseñas, tokens, `.env` ni cadenas de conexión (se borraron los artefactos y se retiró el reporte HTML; el reporte sigue en el historial de Git con la contraseña anterior, ya rotada).
- [ ] Todo lo descrito ocurrió realmente y lo hizo el responsable indicado.
