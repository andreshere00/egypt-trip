# Egipto 25–31 de marzo

Itinerario interactivo de un viaje de siete días por Egipto, publicado como página estática en GitHub Pages. Tiene dos opciones, con un selector A/B:

- **A, con Fayún:** El Cairo, Alejandría, Fayún y Luxor.
- **B, con Asuán:** El Cairo, Alejandría, Luxor y Asuán.

Las dos incluyen un vuelo en globo aerostático en Luxor el 30 al amanecer.

**Web:** https://andreshere00.github.io/egypt-trip/

## Qué incluye

- **Inicio** con cuenta atrás hasta el 25 de marzo de 2027, un resumen de estado (siguiente paso, reservas pendientes y coste de la opción elegida) y una ilustración de cabecera.
- **Selector de opción** (A o B) en la barra superior, con la tabla «Dos rutas, una diferencia» y el coste total de cada una. La elección se recuerda, y un enlace a un día concreto (por ejemplo `#dom28b`) abre su opción.
- **Reservas por hacer** de cada opción, con una casilla por reserva. Lo que marquéis se guarda en el navegador y actualiza el «siguiente paso» del inicio.
- **Itinerario día a día**, con horarios y notas de cada actividad.
- **Mapas por día** dibujados en SVG, con autopistas, vías principales, calles históricas, el Nilo y los monumentos numerados en el orden de la ruta.
- **Leyenda y distancias**: kilómetros y tiempo aproximado de cada tramo, con el total del día y una escala.
- **Opciones de transporte, entradas y comida** para cada día, con precios estimados.
- **Alojamiento** con buena relación calidad-precio (El Cairo, Fayún y Luxor).
- **Presupuesto** por día y total (entradas, transporte, comida y alojamiento), por persona.
- **Fotos y fichas «por qué ir»** de cada lugar: miniatura en el itinerario y ficha emergente al pasar el ratón, enfocar o tocar un pin del mapa o un evento.
- **Recorrido día a día**: el selector de días queda fijo bajo la barra superior, marca el día visible (con etiquetas para el cumpleaños del 28 y el globo del 30), muestra el progreso del scroll y cada tarjeta enlaza con el día siguiente.
- **Navegación** con Inicio, Itinerario, Presupuesto y Notas: arriba en escritorio y como barra inferior en el móvil.
- **Tarjetas por día** con cabecera (fecha, zona y coste del día), mapa, itinerario y pestañas de transporte, entradas, comida y alojamiento.
- **Modo nocturno** con botón en la barra. Claro y oscuro son dos paletas distintas, con el contraste comprobado; se recuerda tu elección y se respeta la preferencia del sistema.
- **Diseño adaptado al móvil**: mapas, tablas y fichas se adaptan a pantallas estrechas (la ficha se muestra como panel inferior).

## Estructura

```
.
├── index.html   # toda la web: HTML, CSS y JavaScript en un solo archivo
├── assets/img/  # fotos de los lugares (Wikimedia Commons, ≤ 960 px)
├── CREDITS.md   # autores y licencias de las fotos
├── .nojekyll    # evita el procesado con Jekyll en GitHub Pages
├── .gitignore
└── README.md
```

No hay dependencias ni paso de compilación. Las únicas peticiones externas son las fuentes de Google Fonts (EB Garamond y Alegreya Sans); sin conexión, el navegador usa fuentes de respaldo.

## Diseño

Sigue un sistema de diseño tipo «cuaderno de ruta»: lienzo blanco, líneas de 1 px, esquinas de 4 px y sin sombras salvo en las capas flotantes. Los colores salen de variables CSS al inicio de `<style>`: terracota para las acciones, azul Nilo para la navegación y el estado, y dorado solo como relleno pequeño en las etiquetas «Cumpleaños» y «Globo». El color nunca es la única señal: siempre hay icono o texto. Titulares en EB Garamond y texto en Alegreya Sans.

## Cómo está construida

`index.html` contiene el contenido de cada día como HTML y genera mapas, costes y presupuesto con JavaScript a partir de unos bloques de datos al inicio del `<script>`:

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
4. Abre `index.html` en el navegador y comprueba el mapa, la leyenda y el presupuesto en las dos opciones.

## Probar en local

Abre `index.html` directamente en el navegador, o sirve la carpeta:

```bash
python3 -m http.server 8000
```

Después visita http://localhost:8000.

## Despliegue

La web se publica desde la rama `main`, carpeta raíz, con GitHub Pages. Cada `git push` a `main` la actualiza en uno o dos minutos.

## Supuestos y límites

- Precios en euros por persona, suponiendo dos viajeros que comparten taxi, coche y habitación. Son estimaciones y conviene confirmarlos en las webs oficiales antes de viajar.
- El presupuesto incluye los vuelos desde Madrid (€256 ida y vuelta por persona), los vuelos internos y 6 noches de alojamiento. No incluye compras personales, propinas ni seguro.
- Los mapas son esquemas con trazados aproximados. Sirven para orientarse, no para navegar, y la posición de algunos puntos (por ejemplo la rave o el despegue del globo) es aproximada.
- Las fotos son de Wikimedia Commons y se acreditan en [CREDITS.md](CREDITS.md). Los aeropuertos de Luxor y Asuán, el hotel y la cena de Luxor no tienen foto.
- Los horarios de vuelos y trenes de marzo de 2027 no están confirmados.
- Los horarios de museos y yacimientos cambian según la fuente. Revisa las webs oficiales unas semanas antes.
