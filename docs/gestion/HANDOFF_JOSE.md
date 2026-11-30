# Handoff · Jose Antonio (`Antoniii28`)

> Punto de reanudación: **30/11/2026**. Los Días 4, 9 y 10 están integrados y subidos a Drive. El Día 8 está integrado y falta subirlo.

## Estado de las actividades de Jose
| Día | Estado | Dónde |
|---|---|---|
| 4 · Supabase | **Completado y entregado** (PR #16 `3524021`; Drive confirmado por Jose el 27/11) | [Carpeta Drive Día 4](https://drive.google.com/drive/folders/1-2oOgVLFxT0y6G4c3lKfQkGciYth_8_V) |
| 8 · MCP | **Integrado** ([PR #21](https://github.com/Antoniii28/mini-inventario/pull/21), `6359754`). **Falta subirlo a Drive** | `C:\Users\josea\Documents\Entregas-Drive-Pchifus\Pchifus_Dia_08` |
| 9 · Docker y Render | **Integrado, verificado y subido**: #20 (`a8755f1`), falla #24 (`8a56438`, `build_failed`), reparación #30 (`a0e52ec`, `live`). Bitácora final en #31 (aprobado por Luis; falta fusionarlo) | [Carpeta Drive Día 9](https://drive.google.com/drive/folders/1qp2ihFDLsyGir_Yu5k5X9hdlV-dHOrue) |
| 10 · Incidente | **Integrado, verificado y subido**: #28 (`ba7ed4c`, cierra #27), migración `sku_forma_canonica` aplicada. Bitácora final en #31 (aprobado por Luis; falta fusionarlo) | [Carpeta Drive Día 10](https://drive.google.com/drive/folders/1cgU-eNT9UlspWCiXYhhy-LhQNThRXg-z) |

Carpeta oficial del equipo en Drive: [Equipo-PChifus](https://drive.google.com/drive/folders/1J9en4MIlL_VQNVOLTgt5q7tbEHxnMAC7). Cada día va en su propia subcarpeta.

## Autorizaciones vigentes (dadas por Jose)
- Fusionar los PR de documentación **#31 y #19** cuando Luis los apruebe, siempre que las pruebas pasen y no haya conflictos. El #21 ya se fusionó.
- Drive: el agente prepara las carpetas y Jose sube los archivos (no hay integración oficial con Drive en Claude Code). Un día se marca "entregado" solo cuando Jose lo confirma.
- Render: usar la cuenta de Jose para un servicio nuevo `mini-inventario` en el **plan Free**. **No tocar `jafora-web` ni `jafora-api`.** No cambiar variables de entorno desde el MCP.

## Pendientes reales (30/11)
1. **Día 8:** subir `Pchifus_Dia_08` a Drive y registrar el enlace.
2. **PR #31** (bitácoras finales de los Días 9 y 10): ya tiene la aprobación de Luis; falta fusionarlo.
3. **PR #19** (esta documentación de gestión): falta la revisión y la fusión de Luis.
4. **No oficial (nota N-4 del Día 9):** agregar la URL pública de Render en Supabase, en *Authentication → URL Configuration*.

**Seguridad de CI (PR #29):** nunca se publica el reporte HTML de Playwright, ni trazas, capturas o video, porque pueden contener la contraseña de prueba. Solo se publica `resultado-playwright-junit`, revisado sin credenciales.

## Datos técnicos que no hay que repetir
- **Supabase oficial (DT-8):** `snefrzzosulngvootger`, organización `Pchifus-Jose`.
- **Usuarios:**
  - `prueba1`: datos del Día 4 y del Día 8, más el producto de inyección `INY-001`.
  - `prueba2`: pruebas automáticas y secretos de Actions.
  - La cuenta real de Jose, confirmada en el Día 4, tiene 1 producto.
- **`inventario_lector`:** ya creado, con 3 mitigaciones. `DATABASE_URL` está en `mini-inventario-dia08\mcp-inventario\.env`, que se ignora.
- **MCP registrados:** `supabase` (escritura, con aprobación manual), `supabase-lectura` (`read_only=true`), `inventario` (FastMCP) y `plugin:render:render` (OAuth).
- **Secretos de Actions:** existen los 4 desde el 27/11 (`prueba2`). No se vuelven a crear. La contraseña de `prueba2` se rotó dos veces; la última fue el 30/11 a las 02:58 UTC, con `TEST_PASSWORD` actualizado.
- **Estado del código:** los Días 1 a 10 están en `main` (último commit `c682e2c`, `live` en Render).

## Proyecto Supabase oficial (DT-8)
`mini-inventario` · ref `snefrzzosulngvootger` · organización `Pchifus-Jose`. Jose es el propietario: autoriza los MCP, aprueba el SQL y gestiona los usuarios. Implicaciones por día: `docs/diseno.md` § "Proyecto Supabase oficial".
