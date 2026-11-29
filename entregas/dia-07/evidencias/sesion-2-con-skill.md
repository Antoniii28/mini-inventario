# Sesión 2 · Mismo pedido CON skill (conversación limpia independiente)

> Extraído automáticamente de la transcripción real de Claude Code. El texto del agente se copia tal cual.

- **model:** `claude-opus-5-5`
- **session:** `7c5910d0-b8b7-4192-a5cf-6dd1b48f779c`
- **skills_incluye_pruebas_inventario:** `True`
- **agents:** `['claude', 'Explore', 'general-purpose', 'Plan', 'statusline-setup', 'web-fetch']`
- **turnos:** `10`
- **duracion_s:** `40.7`
- **Abierta por:** el agente principal, a pedido de Luis, como proceso nuevo `claude -p` (sin contexto de otra conversación).
- **Comando:** `claude -p "Escribe una prueba de Playwright para editar un producto" --session-id <id> --model claude-opus-5-5 --output-format stream-json --verbose --permission-mode acceptEdits --allowedTools Read Glob Grep Write Edit Skill --disallowedTools Bash "Read(./.env)" "Read(.env)" WebFetch WebSearch`
- **Diferencia con la sesión 1:** sin `Bash`, para no ejecutar pruebas con la contraseña de prueba pendiente de rotación.

## Prompt (único mensaje del usuario)

```text
Escribe una prueba de Playwright para editar un producto
```

## Herramientas usadas (en orden)

1. Skill — pruebas-inventario
1. Glob — {tests/**,*.mjs,*.html,src/**,public/**,js/**}
1. Read — /Users/luisgal/Documents/mini-inventario/docs/gestion/CONTEXTO_COMPARTIDO.md
1. Read — /Users/luisgal/Documents/mini-inventario/public/app.js
1. Read — /Users/luisgal/Documents/mini-inventario/tests/registrar-producto.spec.mjs
1. Read — /Users/luisgal/Documents/mini-inventario/public/index.html
1. Read — /Users/luisgal/Documents/mini-inventario/public/logic.mjs
1. Write — /Users/luisgal/Documents/mini-inventario/tests/editar-producto.spec.mjs

## Respuestas de texto del agente

I escribí la prueba en `tests/editar-producto.spec.mjs`, pero todavía no la he ejecutado. En esta sesión no tengo terminal, así que tampoco sé si pasa ni si `npm test` sigue en verde.

Para probarla:

```sh
npx playwright test tests/editar-producto.spec.mjs
npm test
```

**Lo que hace la prueba:**
- **Preparación:** inicia sesión con `TEST_EMAIL`/`TEST_PASSWORD`. Si faltan, la prueba se salta. Después registra un producto con un SKU único `PI-EDIT-<uuid>`, cantidad 12 y mínimo 5.
- **Caso correcto:** edita a cantidad 3 y mínimo 5, y comprueba que la fila diga "Bajo mínimo". También revisa el texto de las dos ventanas que abre el botón Editar.
- **Caso límite:** edita a 5 y 5, y comprueba que diga "En orden", porque bajo mínimo es estrictamente menor.
- **Caso de error:** intenta poner una cantidad de `-4`. Comprueba que aparezca el mensaje "La cantidad debe ser un número entero mayor o igual a 0" y que la fila siga en 5 / 5. Luego recarga la página para confirmar que el dato tampoco cambió en la base de datos.
- **Limpieza:** en el `finally` borra solo el producto con ese SKU y comprueba que se haya borrado exactamente 1 fila.

**Cómo cumple las reglas de la skill:**
- Para las ventanas de la acción Editar hay un solo manejador, que se registra antes del primer clic, responde en orden con una cola de valores y se quita al final con `page.off`.
- Todos los selectores son por rol o por etiqueta, sin `#id` ni `nth`.
- Para comparar las celdas de la fila uso `toHaveText([...])`, así no hace falta elegir columnas por posición.
- No hay credenciales en el código y no hice commit.

---
