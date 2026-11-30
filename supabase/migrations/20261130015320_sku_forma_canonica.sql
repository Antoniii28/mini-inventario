-- Día 10 · Issue #27: «Pude registrar dos productos con el mismo SKU».
-- El índice único (user_id, lower(sku)) no detecta SKU que se ven iguales pero traen caracteres invisibles
-- (U+200B, BOM…) o espacios Unicode (NBSP U+00A0…). Esta restricción exige la forma canónica que produce
-- normalizeSku() en la web, para que ninguna vía (ni la API directa) pueda guardar esas variantes:
--   · sin espacios en los extremos y sin dos espacios seguidos;
--   · en forma Unicode NFKC (p. ej. sin caracteres de ancho completo);
--   · sin caracteres invisibles de formato;
--   · sin espacios que no sean el espacio ASCII normal.
-- Filas que la incumplían antes de aplicarla: 0 de 7 (consulta de solo lectura, 30/11/2026). No modifica datos.
-- Reversión: alter table public.productos drop constraint productos_sku_canonico_check;
alter table public.productos
  add constraint productos_sku_canonico_check check (
    sku = btrim(sku)
    and sku is nfkc normalized
    and sku !~ '[­᠎​-‏‪-‮⁠-⁤﻿]'
    and sku !~ '[\t\n\v\f\r\u0085   -     　]'
    and position('  ' in sku) = 0
  );
