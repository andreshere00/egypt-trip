# Arquitectura

La web activa es una aplicación React en [`web/`](../web); la web anterior, de un solo HTML, sigue publicada en `/legacy/`.

## Puente de datos

El itinerario no se copia a mano. El plugin de Vite [`web/plugins/legacy-data.ts`](../web/plugins/legacy-data.ts) lee `legacy/` en cada compilación y expone el módulo virtual `virtual:eg-legacy`:

| De dónde | Qué toma |
| --- | --- |
| `legacy/assets/js/app.js`, desde `var NS =` hasta `/* ---------- Montaje de cada día` | Datos (`COST`, `EXTRA`, `LODGE`, `FLIGHT`, `OPTS`, `P`, `PLACE`, `PH`, `EVP`, `MAPS`, `NAMES`, geografía) y `drawMap`, que dibuja los mapas. |
| `legacy/index.html` | Días y eventos (hora, título, texto, «Pendiente»), reservas de cada opción, tabla comparativa, aviso, notas y «Qué incluye / no incluye». |

Si alguna de esas marcas cambia de sitio, la compilación falla con un mensaje que dice qué marca no encuentra. Así editar un precio o un horario en `legacy/` actualiza las dos webs.

## Estado

`web/src/lib/trip.ts` guarda la opción elegida y las reservas marcadas con las mismas claves de `localStorage` que la web anterior (`plan`, `reservas`, `theme`), de modo que las dos webs comparten las elecciones del usuario.

## Rutas

Enrutado por hash (`#/itinerario?dia=28`) para que los enlaces funcionen en GitHub Pages sin reglas de servidor. El parámetro `dia` es el número del día; la opción A/B decide qué variante se muestra.

## Fotos

Las imágenes de `legacy/assets/img/` se importan con `import.meta.glob`; Vite las copia con hash al compilar.

## Despliegue

[`.github/workflows/pages.yml`](../.github/workflows/pages.yml) compila `web/`, copia `legacy/` a `dist/legacy` y publica el resultado con GitHub Pages. En los ajustes del repositorio, *Pages → Source* debe ser **GitHub Actions**.
