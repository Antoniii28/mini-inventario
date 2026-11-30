# Handoff · Luis Angel (`dosientos77-web`)

## Actividades
- **Día 5 · Playwright** (issue [#11](https://github.com/Antoniii28/mini-inventario/issues/11)).
- **Día 6 · GitHub Actions** (issue [#12](https://github.com/Antoniii28/mini-inventario/issues/12)).
- **Día 7 · Skill y subagente** (issue [#13](https://github.com/Antoniii28/mini-inventario/issues/13)).
- Apoyo: revisar los PR de Jose (#15, #16 y Día 8).

## Proyecto Supabase oficial (DT-8)
| Dato | Valor |
|---|---|
| Proyecto | `mini-inventario` · ref `snefrzzosulngvootger` · organización `Pchifus-Jose` (propietario: Jose) |
| `SUPABASE_URL` | `https://snefrzzosulngvootger.supabase.co` (no es secreta) |
| `SUPABASE_KEY` | Llave **publishable** (`sb_publishable_...`). Te la pasa Jose por un canal privado |
| Tabla | `productos` con RLS y 4 políticas, ya creada. **No ejecutes SQL ni crees otro proyecto** |
| Usuario para tus pruebas | `pchifus.prueba2@example.com`, confirmado. Jose te pasa la contraseña por un canal privado |
| Usuario reservado | `pchifus.prueba1@example.com`: sus 3 productos son la evidencia del Día 4 y los datos del Día 8. No los borres ni los modifiques |

No necesitas acceso al panel de Supabase para los Días 5 a 7: solo la URL, la llave publishable y el usuario de prueba.

Detalles e implicaciones por día: `docs/diseno.md` § "Proyecto Supabase oficial" (PR #16).

## Estado (30/11)
| Día | Estado | PR en `main` | Drive |
|---|---|---|---|
| 5 | **Completado** | #17 (`2a4c370`) y bitácora #22 (`551b62e`; issue #18 cerrado) | [Subido](https://drive.google.com/drive/folders/1mY7USfWQa6KEzj97YYmJODwF40sLzFFh) |
| 6 | **Completado** | #23 (`b97bf66`), CI seguro #29 (`9feca84`) y cierre #25 (`6b0ddeb`) | [Subido](https://drive.google.com/drive/folders/1wJXucPumBVCk8-S-eG8b2NaeZ738iE5f) |
| 7 | **Completado** | #26 (`c682e2c`) | [Subido](https://drive.google.com/drive/folders/1lS-rXPmUFCjxcmxUWONBjaTvN43-K124) |

- **Contraseña de `prueba2`:** se rotó el 30/11 después del incidente del reporte HTML. El secreto `TEST_PASSWORD` ya tiene la nueva. Si corres las pruebas en tu equipo, pídele a Jose la contraseña nueva por un canal privado.

## Ahora mismo
- Revisar el PR [#19](https://github.com/Antoniii28/mini-inventario/pull/19), con esta tabla y los documentos de gestión.
- El PR [#31](https://github.com/Antoniii28/mini-inventario/pull/31) ya tiene tu aprobación y solo falta fusionarlo.

## Día 5 (referencia)
| Tema | Detalle |
|---|---|
| `.env` | `SUPABASE_URL=` · `SUPABASE_KEY=` · `PORT=` · `TEST_EMAIL=pchifus.prueba2@example.com` · `TEST_PASSWORD=`. Nunca se sube; `git check-ignore .env` lo confirma |
| Acciones personales pendientes | Cambiar **a mano** `<` por `<=` en `public/logic.mjs`, correr las pruebas (rojo), revertir y correrlas de nuevo (verde). No hacer commit del cambio roto |
| PR de la bitácora | Revisor `Antoniii28`; `Refs #11` y `Closes #18` |

## Día 6
| Tema | Detalle |
|---|---|
| Empieza cuando | **Ya**: el Día 5 está en `main` y los secretos existen |
| Rama | `dia-06-ci`, desde `main` |
| Secretos | Ya creados por Jose (B4). No los vuelvas a crear ni pegues valores en el chat |
| Puntos clave del flujo | Node 22; `npm ci`; `npx playwright install --with-deps chromium`; `npx playwright test` con `env:` tomado de `${{ secrets.* }}`; **no** publicar `playwright-report/`: el reporte HTML guarda el texto escrito en los campos, incluida la contraseña de prueba (incidente del 30/11). Desde el PR #29, en CI Playwright usa `list` y JUnit, sin trazas, capturas ni video. Un paso revisa que no haya credenciales y solo se sube `resultado-playwright-junit`. El reporte HTML queda solo en local y nunca se sube ni se comparte |
| Puede modificar | `.github/workflows/ci.yml`, `entregas/dia-06/**` y el cambio temporal que rompe una prueba (después se revierte) |
| Acciones personales | Capturas en verde, rojo y verde del **mismo** PR; pedir el diagnóstico sin dar pistas; explicar la causa **con tus palabras**; merge después de la revisión de Jose |
| Comandos | `gh secret list` · `gh pr checks` · `gh run list` · `gh run view --log-failed` |
| PR | Revisor `Antoniii28`; `Refs #12` |

## Día 7
| Tema | Detalle |
|---|---|
| Empieza cuando | El Día 6 esté en `main` y el CI esté en verde |
| Rama | `dia-07-skill`, desde `main` |
| Puede modificar | `.claude/skills/pruebas-inventario/SKILL.md`, `.claude/agents/revisor-pr.md`, `entregas/dia-07/**` |
| Acciones personales | Abrir **2 conversaciones limpias**; guardar el código sin skill en la bitácora y **descartar** el archivo; escribir la comparación |
| Pruebas | Ejecutar `revisor-pr` y comprobar con `git status` que no cambió nada |
| PR | Revisor `Antoniii28`; `Refs #13` |

## Necesitas de Jose
Llave publishable y contraseña de prueba por un canal privado · secretos de Actions (B4) · revisión de tus PR.

## Al terminar cada día
Completar `entregas/dia-0X/Pchifus_Evidencia_Dia_0X.md` y subir la carpeta a Drive cuando el PR esté fusionado.
