# Bitácora — Día 9 · Docker, Render y diagnóstico de un despliegue fallido

**Equipo:** Pchifus  
**Responsable:** Jose Antonio Flores Cuamatzi (`Antoniii28`)  
**Ramas y PR:** `dia-09-render` → [#20](https://github.com/Antoniii28/mini-inventario/pull/20) (`a8755f1`) · falla `demo/dia-09-falla` → [#24](https://github.com/Antoniii28/mini-inventario/pull/24) (`8a56438`) · reparación `fix/dia-09-reparacion-render` → [#30](https://github.com/Antoniii28/mini-inventario/pull/30) (`a0e52ec`)  
**URL pública:** https://mini-inventario-j806.onrender.com  
**Instrucciones oficiales:** [`docs/actividades-oficiales/dia-09/GUIA.md`](../../docs/actividades-oficiales/dia-09/GUIA.md)

> **Estado:** ciclo completo.
> - Falla controlada: `8a56438` dio `build_failed`.
> - Reparación: `a0e52ec` quedó `live` y la URL pública se comprobó.
> - Captura del panel *Environment* incluida.

## Objetivo
"Hoy empaquetas tu aplicación, la publicas en Render con una URL real y usas el MCP de Render para leer una falla como lo harías en producción." (actividad oficial)

## Avance verificado
| Paso | Quién | Resultado |
|---|---|---|
| `Dockerfile` y `.dockerignore` con el prompt oficial | Agente | ✅ `node:22.23.5-alpine`, `npm ci --omit=dev`, usuario `node` y `CMD ["node","server.js"]`, sin `.env` en la imagen |
| El servidor escucha en `0.0.0.0` y en `process.env.PORT` | Agente | ✅ Verificado sin Docker: `node server.js` sin `.env`, con las variables en el entorno y `PORT=10000` → escucha en `0.0.0.0:10000`; `/` 200; `/config.js` con llave publishable |
| `signUp` con `emailRedirectTo: window.location.origin` | Agente | ✅ La confirmación vuelve al mismo sitio (localhost o Render) |
| `npm test` | Agente | ✅ 13/13 |
| Plugin oficial de Render (`render@claude-plugins-official`) | Jose lo instaló y autorizó con OAuth; el agente revisó antes su `.mcp.json` y su *hook* | ✅ `/mcp` → "Signed in and connected to plugin:render:render" |
| `list_workspaces` y `list_services` con el MCP | Agente | ✅ Solo lectura. Espacio de trabajo "JoseAntonio's workspace"; solo existen `jafora-web` y `jafora-api` (no se tocaron); todavía no hay servicio `mini-inventario` |
| `.wslconfig` (`memory=2GB`, `processors=2`, `swap=4GB`) y `wsl --shutdown` | Jose lo autorizó; el agente comprobó que en Ubuntu no había trabajos activos | ✅ Docker Desktop arrancó (motor 29.8.2) con unos 0,7 GB libres de 7,6 GB |
| `docker build -t mini-inventario .` | Agente | ✅ Pasos `[1/6]` a `[6/6]` sin errores; imagen de 248 MB |
| Contenido de la imagen | Agente | ✅ `/app` = `server.js`, `public/`, `package*.json` y `node_modules`. Sin `.env`, `tests`, `entregas` ni `.git`. Usuario `node` (uid 1000). `node_modules/@playwright` es una carpeta vacía: `--omit=dev` funcionó |
| `docker run --env-file .env -e PORT=3000 -p 3000:3000 mini-inventario` | Agente | ✅ Log "Mini Inventario escuchando en http://0.0.0.0:3000"; `GET /` 200; `/config.js` solo con la URL oficial y la llave publishable (ninguna variable `TEST_*`) |
| `npx playwright test` contra el contenedor (`prueba2`) | Agente | ✅ **4 passed** (18.4 s) |
| Captura | Agente | ✅ [`capturas/01-contenedor-local.png`](capturas/01-contenedor-local.png): sesión de `prueba2` servida por el contenedor. Salida de los comandos en [`evidencias/docker-local.txt`](evidencias/docker-local.txt) |
| Servicio Render `mini-inventario` (Web Service, Docker, Free, Oregon, Auto-Deploy *On Commit*, rama `dia-09-render`) con `SUPABASE_URL` y `SUPABASE_KEY` publishable | **Jose, en el panel** (28/11/2026 00:47 UTC) | ✅ Primer despliegue `live` en unos 24,5 s con el commit `8de0d6f` |
| Verificación con el MCP de Render: `list_services`, `list_deploys`, `list_logs` | Agente (solo lectura; JAFORA no se tocó) | ✅ Build `[1/6]`–`[6/6]`; log "escuchando en http://0.0.0.0:10000"; "Your service is live". Detalle en [`evidencias/render-despliegue.txt`](evidencias/render-despliegue.txt) |
| URL pública **https://mini-inventario-j806.onrender.com** | Agente | ✅ `GET /` 200 (12,5 s; el servicio Free estaba dormido); `/config.js` solo con la URL y la llave publishable; `/.env` y `/server.js` → 404 |
| Inicio de sesión en la URL pública y captura | Agente (Playwright con Edge, usuario de prueba `prueba2`) | ✅ [`capturas/02-render-publico.png`](capturas/02-render-publico.png): sesión iniciada; la tabla muestra solo las 2 filas de ese usuario, lo que prueba la conexión con Supabase Auth y la base de datos |

## Explicación del Dockerfile
| Instrucción | Para qué |
|---|---|
| `FROM node:22.23.5-alpine` | Imagen oficial y ligera de Node 22, la misma versión que en desarrollo |
| `ENV NODE_ENV=production` | Express y npm trabajan en modo producción |
| `WORKDIR /app` | Carpeta de trabajo dentro del contenedor |
| `COPY package.json package-lock.json ./` | Primero los manifiestos, para reutilizar la capa de dependencias si no cambian |
| `RUN npm ci --omit=dev && npm cache clean --force` | Instala las versiones exactas del lockfile, sin Playwright ni otras herramientas de desarrollo |
| `COPY server.js ./` y `COPY public ./public` | Solo lo necesario para ejecutar; nunca `.env` |
| `USER node` | No ejecutar como root |
| `EXPOSE 3000` | Puerto de referencia para la prueba local; Render inyecta su propio `PORT` (10000) |
| `CMD ["node", "server.js"]` | Arranca sin `--env-file`: las variables llegan de `docker run --env-file` o del panel de Render |

## Error o mala decisión de la IA (en revisión)
- **Falsa alarma revisada antes de reportar:** una búsqueda rápida dentro de la imagen encontró "playwright" en `node_modules` y pareció que `--omit=dev` había fallado. Antes de dar el resultado, el agente revisó el lockfile (los paquetes de Playwright tienen `dev=true`) y el tamaño de la carpeta: `@playwright` está vacía (4 KB). La conclusión correcta es que Playwright **no** está en la imagen.

## Servicio en `main` (30/11)
- **Rama del servicio:** Jose la cambió de `dia-09-render` a `main` en el panel.
  - Los dos primeros intentos no se guardaron. El MCP lo detectó: `updatedAt` no cambiaba y no había eventos.
  - El tercer intento funcionó: `a8755f1` quedó `live` desde `main` a las 01:01 UTC.
- **Despliegues de `main` posteriores, todos automáticos (*On Commit*) y `live`:**
  - `9feca84` (PR #29);
  - `ba7ed4c` (PR #28, Día 10), a las 03:27:57 UTC.

## Falla controlada y diagnóstico con el MCP (paso 4 oficial)
- **Cómo se introdujo la falla:** las reglas del equipo prohíben los commits directos a `main` (nota N-2), así que la línea se agregó con un PR pequeño, el [#24](https://github.com/Antoniii28/mini-inventario/pull/24).
  - El PR solo cambia el `Dockerfile`, con dos líneas:
    ```dockerfile
    # DEMO Día 9 (falla controlada, se revierte en el PR siguiente)
    RUN npm run no-existe
    ```
  - Luis lo aprobó sobre `9be5b63`.
  - Su CI ([46347392511](https://github.com/Antoniii28/mini-inventario/actions/runs/46347392511)) quedó en verde con 19/19 y 5 passed. El CI no construye la imagen Docker, por eso no detecta esta falla.
  - Se fusionó con *squash* el 30/11 a las 03:30:44 UTC, como `8a56438` en `main`.
- **Lo que hizo Render**, consultado con `list_deploys`, `get_deploy`, `list_events` y `list_logs`, todo en solo lectura:
  - Tomó el commit nuevo de `main` (`deploy_started` a las 03:30:46, `trigger newCommit=8a56438`).
  - Terminó con `build_failed` y `deploy_ended`, estado `failed`, `nonZeroExit=1`, a las 03:31:17.
- **Causa exacta, según el log de construcción:**
  ```
  #11 [5/7] RUN npm run no-existe
  #11 0.342 npm error Missing script: "no-existe"
  #11 ERROR: process "/bin/sh -c npm run no-existe" did not complete successfully: exit code: 1
  Dockerfile:17
    17 | >>> RUN npm run no-existe
  ```
  El `Dockerfile` pide ejecutar un script de npm que no existe en `package.json`, y la construcción se detiene en la línea 17.
- **Es la falla controlada y no otro problema:**
  - Los pasos 1 a 4 (imagen base, `WORKDIR`, `COPY` y `npm ci`) terminaron sin errores.
  - El error está justo en la línea que agregó el PR #24.
  - No hubo errores de variables, puerto, memoria ni red, y el contenedor nunca llegó a arrancar.
- **Impacto para los usuarios: ninguno.** Render conservó en línea el último despliegue correcto, `ba7ed4c`. La URL pública siguió respondiendo 200 en `/`, `/config.js` y `/logic.mjs`.
- **Evidencia completa:** [`evidencias/render-falla-controlada.txt`](evidencias/render-falla-controlada.txt).

## Reparación y verificación (paso 5 oficial)
- **PR [#30](https://github.com/Antoniii28/mini-inventario/pull/30):** quita solo esas dos líneas.
  - El `Dockerfile` vuelve a ser idéntico al de `a8755f1`, que Render ya había desplegado con éxito.
  - `npm test` dio 19/19 en local.
  - El CI ([46347691016](https://github.com/Antoniii28/mini-inventario/actions/runs/46347691016)) quedó en verde.
- Luis aprobó el PR sobre `5e65569` (03:55 UTC). Se fusionó con *squash* como `a0e52ec` (03:57:04 UTC).
- **Render**, consultado con el MCP en solo lectura:
  - Tomó el commit solo, por *On Commit* (`deploy_started`, `trigger newCommit=a0e52ec`).
  - La construcción terminó con `succeeded` en 6 pasos (`[1/6]` a `[6/6]`). El paso de la falla ya no aparece.
  - El log muestra "Mini Inventario escuchando en http://0.0.0.0:10000" y "Your service is live" (03:57:28 UTC).
- **URL pública** (03:57:50 UTC):
  - `/`, `/config.js` y `/logic.mjs` responden 200.
  - `/config.js` solo expone la URL y la llave publishable.
  - `/.env` y `/server.js` responden 404.
  - Con `prueba2` se inicia sesión y la tabla muestra solo sus 2 productos. Captura en [`capturas/04-render-restaurado.png`](capturas/04-render-restaurado.png).
- **El despliegue final usa el código reparado:** el commit desplegado es `a0e52ec` y su construcción ya no tiene el paso `npm run no-existe`.
- **Evidencia:** [`evidencias/render-restauracion.txt`](evidencias/render-restauracion.txt).

## Prompts clave
- **Prompt oficial del diagnóstico**, usado tal cual: «Usa el MCP de Render para listar el último despliegue de mi servicio y leer sus logs. Explícame la causa exacta de la falla y qué línea la provocó. No cambies variables ni lances despliegues sin preguntarme.»
- **Instrucción de Jose (30/11):** «Fusionar después el PR #24 […] Conserva la falla controlada prevista en Dockerfile […] Utiliza el MCP de Render para consultar los eventos y logs […] No declares completado el diagnóstico si Render no ha intentado construir o desplegar esa versión.»

## Comandos y herramientas aprobados y rechazados
- **Aprobado por Jose:**
  - crear el servicio en el panel;
  - cambiar la rama del servicio a `main`;
  - fusionar #24 con la aprobación de Luis;
  - preparar la reparación en un PR aparte.
- **Herramientas del MCP de Render usadas, todas de solo lectura:** `list_services`, `get_service`, `list_deploys`, `get_deploy`, `list_events` y `list_logs`.
- **Rechazado:**
  - cambiar variables de entorno desde el MCP;
  - lanzar despliegues manuales (`trigger_deploy`);
  - consultar o tocar los servicios de JAFORA;
  - hacer commits directos a `main`.

## Cómo se comprobó
- **Falla:** el estado del despliegue (`build_failed`) y los eventos y el log literal de Render, todos consultados con el MCP y no supuestos.
- **Servicio durante la falla:** la URL pública se comprobó con peticiones HTTP.
- **Reparación:** se comprobó con el despliegue `live` de `a0e52ec`, visto en eventos y logs del MCP, con peticiones HTTP a la URL pública y con el inicio de sesión real con Playwright.

## Llaves en el panel de Render (evidencia «las llaves están en el panel»)
- [`capturas/03-render-environment.png`](capturas/03-render-environment.png): captura que tomó Jose en Render → *mini-inventario* → *Environment*.
- Muestra solo `SUPABASE_KEY` y `SUPABASE_URL`, con los valores **ocultos**.
- El `.dockerignore` excluye `.env`, así que la imagen no lleva llaves: llegan del panel.

## Criterios de aceptación oficiales
- [x] **Servicio Render (Docker, Free)** con `SUPABASE_URL` y `SUPABASE_KEY` en el panel y *Auto-Deploy On Commit*.
  - Evidencia: [`03-render-environment.png`](capturas/03-render-environment.png) y [`render-despliegue.txt`](evidencias/render-despliegue.txt).
  - Los despliegues de `8a56438` y `a0e52ec` empezaron solos con `newCommit`.
- [x] **La URL pública abre e inicia sesión.** Capturas: [`02-render-publico.png`](capturas/02-render-publico.png) y [`04-render-restaurado.png`](capturas/04-render-restaurado.png).
- [x] **Despliegue fallido con `RUN npm run no-existe` y diagnóstico con el MCP.** Evidencia: [`render-falla-controlada.txt`](evidencias/render-falla-controlada.txt).
- [x] **Despliegue reparado y URL comprobada.** Evidencia: [`render-restauracion.txt`](evidencias/render-restauracion.txt).

## Pendiente (no oficial)
- ⏳ Jose agrega la URL pública en *Authentication → URL Configuration* de Supabase (*Redirect URLs*). Así los correos de confirmación pueden volver a Render. Es la nota N-4: no es un requisito de la rúbrica.
