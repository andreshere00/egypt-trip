---
name: Egipto · cuaderno de ruta
colors:
  light:
    background: "#FFFFFF"
    foreground: "#1F1A14"
    muted: "#F6F1E7"
    muted-foreground: "#5B5246"
    primary: "#B5421B"
    primary-hover: "#983716"
    nile: "#0E6B78"
    accent: "#E3F0F1"
    border: "#E3DCCD"
    input: "#857B6B"
    gold: "#F2B632"
  dark:
    background: "#0E1214"
    foreground: "#F4EFE4"
    muted: "#1B2326"
    muted-foreground: "#B4BBB5"
    primary: "#F2926A"
    primary-hover: "#F7A786"
    nile: "#6CC4CE"
    accent: "#123239"
    border: "#2B3437"
    input: "#6F7C7E"
    gold: "#F2B632"
typography:
  heading: EB Garamond, 500
  body: Alegreya Sans, 17px / 1.55
  numbers: lining-nums tabular-nums
radius: 4px
---

# Sistema de diseño

Estilo «cuaderno de ruta»: lienzo blanco, líneas de 1 px, esquinas de 4 px y sin sombras salvo en capas flotantes. Los tokens viven en [`web/src/index.css`](web/src/index.css) (variables CSS con `light-dark()`); la web anterior los tiene en `legacy/assets/css/main.css`.

## Color

| Token | Uso |
| --- | --- |
| `primary` (terracota) | Acciones principales, entradas en el presupuesto, avisos «Pendiente». |
| `nile` | Navegación activa, estado, enlaces secundarios, foco (`ring`). |
| `accent` | Fondo de lo seleccionado (opción A/B, día elegido, siguiente paso). |
| `gold` | Solo como relleno pequeño con texto negro: «Cumple» y «Globo». Nunca como texto. |
| `muted` | Franjas y cabeceras de tabla. |
| `lapis`, `papyrus`, `water`, `roadout`, `roadin`, `dune-a` | Solo mapas e ilustración. |

Claro y oscuro son dos paletas distintas, no una inversión: cada pareja texto/fondo supera 4,5:1 y los bordes de controles 3:1. El color nunca es la única señal: cada estado lleva además icono, relleno o texto (la opción activa lleva un check, el día elegido una barra inferior).

## Tipografía

EB Garamond para titulares y cifras destacadas, Alegreya Sans para el texto (17 px, interlineado 1,55). Cifras con `lining-nums tabular-nums` para que las columnas de precios alineen.

## Componentes

- **Shell**: barra superior con navegación, selector A/B y tema en escritorio; barra inferior de cuatro destinos en móvil. Enlace «Saltar al contenido».
- **Selector A/B**: grupo de dos botones con `aria-pressed`; en móvil solo «A» y «B».
- **Selector de día**: lista que se desplaza en horizontal y se mantiene bajo la barra; el día elegido queda centrado.
- **Tarjeta de evento**: hora en serif, título, texto, chips de coste (punto de color + texto) y botón «¿Por qué ir?» que abre la ficha con foto.
- **Mapas**: SVG dibujado por la función `drawMap` de la web anterior; los pines son botones con teclado y abren la misma ficha.
- **Tablas**: dentro de una región desplazable con foco de teclado.

## Objetivos táctiles y movimiento

Mínimo 44 px en todo lo pulsable. Animaciones de entrada de 220 ms que se desactivan con `prefers-reduced-motion`.
