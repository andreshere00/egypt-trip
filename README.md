# Egipto 25–31 de marzo

Itinerario interactivo de un viaje de siete días por Egipto, publicado en GitHub Pages. Tiene dos opciones, con un selector A/B:

- **A, con Hurghada (preferida):** El Cairo, Luxor y Hurghada (Mar Rojo).
- **B, con Fayún:** El Cairo, Alejandría, Fayún y Luxor.

Las dos incluyen un vuelo en globo aerostático en Luxor al amanecer (el 29 en la A, el 30 en la B).

**Web:** https://andreshere00.github.io/egypt-trip/

## Las dos webs

- **Web principal** (`web/`): aplicación React 19 con TypeScript, Vite, Tailwind 4 y componentes al estilo shadcn/ui. Cuatro páginas (Inicio, Itinerario, Presupuesto y Notas) con enrutado por hash.
- **Web anterior** (`legacy/`): la versión de un solo HTML con CSS y JavaScript propios. Sigue publicada en [`/legacy/`](https://andreshere00.github.io/egypt-trip/legacy/) y es la **fuente de los datos**: la web principal lee de ella los precios, horarios, mapas y fichas en cada compilación (ver [docs/arquitectura.md](docs/arquitectura.md)). Comparte con la web principal la opción elegida, las reservas marcadas y el tema.

```bash
cd web
npm install
npm run dev      # servidor local con recarga
npm run build    # comprueba tipos y genera web/dist
```

## Qué incluye

- **Inicio** con cuenta atrás hasta el 25 de marzo de 2027, un resumen de estado (siguiente paso, reservas pendientes y coste de la opción elegida) y una ilustración de cabecera.
- **Selector de opción** (A o B) en la barra superior, con la tabla «Dos rutas, una diferencia» y el coste total de cada una. La elección se recuerda, y un enlace a un día concreto (por ejemplo `#/itinerario?dia=28`) lo abre.
- **Reservas por hacer** de cada opción, con una casilla por reserva. Lo que marquéis se guarda en el navegador y actualiza el «siguiente paso» del inicio.
- **Itinerario día a día**, con horarios y notas de cada actividad.
- **Mapas por día** dibujados en SVG, con autopistas, vías principales, calles históricas, el Nilo y los monumentos numerados en el orden de la ruta.
- **Leyenda y distancias**: kilómetros y tiempo aproximado de cada tramo, con el total del día y una escala.
- **Opciones de transporte, entradas y comida** para cada día, con precios estimados.
- **Alojamiento** con buena relación calidad-precio (El Cairo, Luxor, Hurghada y Fayún).
- **Presupuesto** por día y total (entradas, transporte, comida y alojamiento), por persona.
- **Fotos y fichas «por qué ir»** de cada lugar: botón «¿Por qué ir?» en cada evento del itinerario y ficha al tocar un pin del mapa.
- **Recorrido día a día**: el selector de días queda fijo bajo la barra superior, marca el día visible (con etiquetas para el cumpleaños del 28 y el globo), muestra el progreso del scroll y cada tarjeta enlaza con el día siguiente.
- **Navegación** con Inicio, Itinerario, Presupuesto y Notas: arriba en escritorio y como barra inferior en el móvil.
- **Tarjetas por día** con cabecera (fecha, zona y coste del día), mapa, itinerario y pestañas de transporte, entradas, comida y alojamiento.
- **Modo nocturno** con botón en la barra. Claro y oscuro son dos paletas distintas, con el contraste comprobado; se recuerda tu elección y se respeta la preferencia del sistema.
- **Diseño adaptado al móvil**: mapas, tablas y fichas se adaptan a pantallas estrechas (la ficha se muestra como panel inferior).

## Estructura

```
.
├── web/                    # web principal (React + Vite + Tailwind)
│   ├── plugins/legacy-data.ts   # lee los datos de legacy/ al compilar
│   └── src/                # páginas, componentes, estado y estilos
├── legacy/                 # web anterior, publicada en /legacy/
│   ├── index.html          # contenido de cada día
│   └── assets/
│       ├── css/main.css
│       ├── js/app.js       # datos (COST, MAPS, PLACE…) y dibujo de mapas
│       └── img/            # fotos de los lugares (Wikimedia Commons, ≤ 960 px)
├── docs/arquitectura.md    # cómo se conectan las dos webs
├── DESIGN.md               # sistema de diseño
├── CREDITS.md              # autores y licencias de las fotos
├── .github/workflows/pages.yml   # compila web/ y publica con GitHub Pages
├── .gitignore
└── README.md
```

La web principal sirve las fuentes desde el propio paquete (`@fontsource`), sin peticiones externas. La web anterior usa Google Fonts; sin conexión, el navegador usa fuentes de respaldo.

## Diseño

Sigue un sistema de diseño tipo «cuaderno de ruta»: lienzo blanco, líneas de 1 px, esquinas de 4 px y sin sombras salvo en las capas flotantes. Los colores salen de variables CSS (`web/src/index.css`, y `legacy/assets/css/main.css` en la anterior): terracota para las acciones, azul Nilo para la navegación y el estado, y dorado solo como relleno pequeño en las etiquetas «Cumpleaños» y «Globo». El color nunca es la única señal: siempre hay icono o texto. Titulares en EB Garamond y texto en Alegreya Sans.

## Cómo está construida

`legacy/index.html` contiene el contenido de cada día como HTML y `legacy/assets/js/app.js` genera mapas, costes y presupuesto a partir de unos bloques de datos al inicio. La web principal los reutiliza tal cual:

| Bloque | Qué define |
| --- | --- |
| `COST` | Costes por evento de cada día (`act`, `trans`, `food`), en euros por persona. Se asocian por orden de aparición. |
| `EXTRA` | Gastos del día que no pertenecen a un evento (desayunos, cenas, taxis). |
| `LODGE` | Precio de la habitación doble por noche. Se reparte entre dos personas. |
| `FLIGHT` | Precio de los vuelos Madrid ⇄ El Cairo por persona. Los internos van en `COST`. |
| `OPTS` | Opciones de transporte, entradas, comida y alojamiento de cada día. |
| `P` | Puntos del mapa con longitud y latitud. |
| `PLACE`, `PH`, `EVP` | Foto y texto «por qué ir» de cada lugar, créditos de las fotos y lugar asociado a cada evento. |
| `ROADS`, `NILE`, `SEA`, `REDSEA`, `LAKES`, `DELTA` | Geografía del mapa (carreteras, río, mares, lagos y delta). |
| `MAPS` | Mapa de cada día: encuadre, ruta, etiquetas y modo de transporte. |

Las distancias se calculan con la fórmula de Haversine sobre la ruta, multiplicadas por un factor para aproximar el trazado por carretera. El tiempo supone tráfico normal de El Cairo.

### Editar el itinerario

1. Cambia el texto del evento en la sección del día (`<section class="day" id="...">`). Los días propios de una opción llevan `data-plan="a"` o `"b"` y un id con ese sufijo; los demás son comunes. La tabla comparativa y las notas están escritas a mano.
2. Ajusta su coste en `COST` (el orden del array es el de los eventos).
3. Si cambia una parada, edita su punto en `P`, la ruta del día en `MAPS` y, si tiene foto, su entrada en `PLACE` y `EVP`.
4. Si una reserva ya está hecha, añade `checked` a su casilla (`<input type="checkbox" data-r="..." checked>`): saldrá como reservada para todos, salvo que alguien la haya cambiado en su navegador. Para enlazar la actividad, añade `<a class="rlink" href="...">texto</a>` justo después de `<span class="det">`.
5. Ejecuta `npm run dev` en `web/` (o abre `legacy/index.html`) y comprueba el mapa, la leyenda y el presupuesto en las dos opciones.

Si tocas la estructura de `legacy/index.html` (clases de las secciones de día, lista de reservas, tabla comparativa) o mueves las marcas `var NS =` y `/* ---------- Montaje de cada día`, la compilación de `web/` falla indicando qué falta.

## Probar en local

La web principal: `cd web && npm run dev`. La anterior, sirviendo la raíz del repositorio:

```bash
python3 -m http.server 8000
```

Después visita http://localhost:8000/legacy/.

## Despliegue

El workflow [`pages.yml`](.github/workflows/pages.yml) compila `web/`, copia `legacy/` a `dist/legacy` y publica con GitHub Pages en cada `push` a `main`. En *Settings → Pages*, la fuente debe ser **GitHub Actions**.

## Supuestos y límites

- Precios en euros por persona, suponiendo dos viajeros que comparten taxi, coche y habitación. Son estimaciones y conviene confirmarlos en las webs oficiales antes de viajar.
- El presupuesto incluye los vuelos desde Madrid (€256 ida y vuelta por persona), los vuelos internos y 6 noches de alojamiento. No incluye compras personales, propinas ni seguro.
- Los mapas son esquemas con trazados aproximados. Sirven para orientarse, no para navegar, y la posición de algunos puntos (por ejemplo la rave o el despegue del globo) es aproximada.
- Las fotos son de Wikimedia Commons y se acreditan en [CREDITS.md](CREDITS.md). Los aeropuertos de Luxor y Asuán, el hotel y la cena de Luxor no tienen foto.
- Están reservados los vuelos Madrid ⇄ El Cairo y los internos de la opción A: El Cairo → Luxor (28 de marzo, 12:40–13:45) y Hurghada → El Cairo (31 de marzo, 12:30–13:30). También el globo de la opción A (29 de marzo, 4:30, unos 30 min de vuelo, €65 por persona) y la excursión en yate con snorkel de Hurghada (30 de marzo, 8:30–16:30, €50 por persona, con desayuno y comida). El resto de horarios de vuelos y trenes no están confirmados.
- Los horarios de museos y yacimientos cambian según la fuente. Revisa las webs oficiales unas semanas antes.
