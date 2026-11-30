# Pchifus · Evidencia Día 7

> **Estado: EN REVISIÓN (PR #26).** Datos reales al 30/11/2026. La prueba con skill ya se ejecutó en verde (5/5 Playwright, 13/13 `node --test`). Faltan la revisión y el merge de José y la subida a Drive.

| Campo | Valor |
|---|---|
| Actividad | Día 7 · Enséñale a tu agente cómo trabaja tu proyecto |
| Responsable real (hace y sube la entrega) | Luis Angel Osorio Galicia (`dosientos77-web`) |
| Issue | [#13](https://github.com/Antoniii28/mini-inventario/issues/13) |
| Pull Request | [#26](https://github.com/Antoniii28/mini-inventario/pull/26) |
| Bitácora | [`entregas/dia-07/README.md`](README.md) |
| Subido a Google Drive | ☐ No. Lo marca el responsable **solo después** de subirlo |

## Qué pide el profesor (texto oficial)
Enlace al pull request, con la comparación en `entregas/dia-07/README.md`.

La bitácora debe incluir:
- [x] Los prompts clave que usaste (README §2, §6 y §7).
- [x] Un error o una mala decisión de la IA, y cómo lo detectaste (README §8).
- [x] Un comando o herramienta que aprobaste o rechazaste, y por qué (README §9).
- [x] Cómo comprobaste que funciona (README §10: prueba con skill en verde, suite 5/5 y 0 residuos).

## Archivos para la carpeta de Drive `Pchifus_Dia_07`
- [x] Este archivo (`Pchifus_Evidencia_Dia_07.md`) con el enlace al PR.
- [x] `README.md` (bitácora con el código sin skill, el código con skill y la comparación)
- [x] Salida del subagente `revisor-pr` con 8 hallazgos: `evidencias/revisor-pr-salida.md`
- [x] Salida de `git status` sin cambios: `evidencias/revisor-pr-git-status.md`
- [x] Ejecución de la prueba con skill y suite completa: `evidencias/prueba-con-skill-ejecucion.txt`
- [x] GitHub Actions en verde con la prueba integrada: `evidencias/ci-pr26.txt`

## Revisión contra la rúbrica oficial (antes de subir)
- [x] **Skill** (25 pts): `.claude/skills/pruebas-inventario/SKILL.md`, con `name`, `description` y las 6 reglas; se activó sola en la sesión 2.
- [x] **Comparación** (20 pts): tabla por regla, mejoras, lo que sigue mal y 0 líneas corregidas (README §5).
- [x] **Subagente** (20 pts): `.claude/agents/revisor-pr.md`, con `tools` sin `Edit` ni `Write` e instrucciones de solo lectura.
- [x] **Ejecución** (15 pts): 8 hallazgos con archivo y gravedad; `git status` limpio antes y después; 2 hallazgos corregidos y el resto explicado.
- [x] **Bitácora** (20 pts): §7 a §10 del README.

## Verificación final
- [ ] El PR está fusionado en `main` y el enlace funciona.
- [x] Ningún archivo o captura muestra contraseñas, tokens, `.env` ni cadenas de conexión (verificado contra los valores de `.env` sin imprimirlos).
- [x] Todo lo descrito ocurrió realmente. La sesión 2 y la ejecución del subagente las lanzó el agente a pedido de Luis, y así consta en el README §2.
