(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var LBL = { act: 'Entradas', trans: 'Transporte', food: 'Comida', lodge: 'Alojamiento' };
  var KEYS = ['act', 'trans', 'food', 'lodge'];
  /* Habitación doble por noche (€), repartida entre dos personas. El 31 no hay noche: el vuelo sale por la noche. */
  var cairo = { room: 64, n: 'El Cairo centro' }, hurghada = { room: 60, n: 'Hurghada' }, luxor = { room: 50, n: 'Luxor' };
  var LODGE = {
    jue25: cairo, vie26: cairo, sab27b: cairo, sab27a: cairo, jue25a: cairo, vie26a: cairo,
    dom28b: { room: 60, n: 'Fayún' }, dom28a: luxor,
    lun29b: luxor, lun29a: hurghada, mar30: luxor, mar30a: hurghada
  };
  var eur = function (n) { return '€' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var FLIGHT = 256; /* € por persona, Madrid ⇄ El Cairo, ida y vuelta */

  /* ---------- Costes por evento (orden en cada día), € por persona ---------- */
  var COST = {
    jue25: ['act:23,trans:8', 'food:10'],
    vie26: ['trans:4', 'act:27', 'food:12', 'trans:5', 'act:120,trans:6'],
    sab27b: ['', 'trans:10', 'food:18', 'act:4,trans:2', 'act:4,trans:2', '', 'trans:10'],
    sab27a: ['', '', 'trans:4', 'act:13', '', 'food:10', 'trans:5', 'act:40', 'trans:4'],
    dom28b: ['act:13,trans:4', 'trans:25', 'food:12', 'act:3', '', 'food:25'],
    dom28a: ['trans:6', 'trans:143', 'food:10,trans:3', 'act:11,trans:3', 'act:9', 'food:15'],
    lun29b: ['act:5,trans:8', 'trans:30', 'trans:90', 'act:9,food:15,trans:4'],
    lun29a: ['', 'act:65', 'food:6', 'act:13,trans:20', 'food:12', 'act:8', 'trans:70', 'food:15'],
    mar30: ['act:80', 'act:13,trans:20', 'act:8', 'act:4', 'food:12', 'act:8', 'food:15,trans:2'],
    mie31b: ['act:11,trans:3', 'food:12', 'trans:94', 'food:15', ''],
    mie31a: ['food:6', 'trans:3', 'trans:8', 'trans:108', '', 'food:18,trans:6', 'trans:5', '', ''],
    jue25a: ['act:23,trans:8', 'food:10'],
    vie26a: ['trans:4', 'act:27', 'food:12', 'trans:5', '', 'act:120,trans:6'],
    mar30a: ['', 'act:55', '', 'food:15,trans:4']
  };
  var EXTRA = {
    jue25: {}, vie26: { food: 14, n: 'desayuno y cena' },
    jue25a: {}, vie26a: { food: 14, n: 'desayuno y cena' },
    sab27b: { food: 14, n: 'desayuno y cena' }, sab27a: { food: 14, n: 'desayuno y cena' },
    dom28b: { food: 8, n: 'desayuno y agua' }, dom28a: { food: 6, n: 'desayuno' },
    lun29b: { food: 16, n: 'desayuno y comida' }, lun29a: {},
    mar30: { food: 8, n: 'desayuno' }, mar30a: {},
    mie31b: { food: 8, n: 'desayuno' }, mie31a: {}
  };

  /* ---------- Opciones de transporte, entradas, comida y alojamiento ---------- */
  var SLEEP = {
    aswan: [
      ['Hotel o casa nubia junto al Nilo', '€35–75 por habitación', 'En Gharb Soheil o Elefantina; se llega en barca o taxi. Estimado: €55.'],
      ['Hotel 3–4* en la Corniche', '€40–80 por habitación', 'Más céntrico y práctico para la salida temprana del 29.']
    ],
    cairo: [
      ['Hotel 4* en Zamalek', '€55–90 por habitación', 'Calles tranquilas, cafés a pie y cerca del Nilo. Estimado: €64 por noche.'],
      ['Hotel 3–4* en Downtown', '€45–80 por habitación', 'Más céntrico y ruidoso; cerca de la estación de Ramsés y del metro.']
    ],
    fayum: [
      ['Lodge o ecolodge en Tunis Village', '€45–90 por habitación', 'Pide cena en el alojamiento para el cumpleaños y avisa de que queréis tarta. Estimado: €60.'],
      ['Casa de huéspedes en el pueblo', '€25–45 por habitación', 'Más sencilla; comprueba agua caliente y valoraciones.']
    ],
    hurghada: [
      ['Hotel o resort 3–4* con playa', '€45–90 por habitación', 'Zona de la marina o Sekalla. Estimado: €60.'],
      ['Hotel sencillo en El Dahar', '€25–45 por habitación', 'Más barato; sin playa propia.']
    ],
    luxor: [
      ['Hotel 3–4* en la orilla este (29 y 30)', '€35–70 por habitación', 'Cerca del Templo de Luxor y de la Corniche. Estimado: €50.'],
      ['Casa de huéspedes en la orilla oeste', '€25–50 por habitación', 'Más tranquila y junto a los yacimientos; para cenar en el centro hay que cruzar el río.']
    ]
  };
  var BOAT_DINNER = ['Cena en barco por el Nilo', '€45–60 por persona', 'Muchos incluyen danza del vientre y tanoura. Pide mesa junto al escenario y avisa del cumpleaños. Estimado: €50.'];
  var GEM = ['Grand Egyptian Museum', '~€27', 'Solo online, con franja horaria, en tickets.gem.eg. Descuento con carné de estudiante.'];
  var PYR = ['Recinto de las pirámides y Esfinge', '~€13', 'El interior de la Gran Pirámide (~€22) es un extra.'];
  var ALEX_TICK = [
    ['Biblioteca de Alejandría', '~€4', 'Planetario y museos se pagan aparte. Los sábados cierra antes y los viernes no abre.'],
    ['Ciudadela de Qaitbay', '~€4', 'Se paga en taquilla.']
  ];
  var ALEX_FOOD = ['Marisco frente al mar', '€15–25 por persona', 'En Anfushi el pescado se elige por peso y lo cocinan al momento.'];
  var ALEX_TRAIN = ['Tren ENR Ramsés ⇄ Alejandría', '€8–12 por trayecto', 'Primera clase con aire acondicionado, unas 2 h 20. Compra con antelación.'];
  var ALEX_TAXI = ['Taxi o Uber en Alejandría', '€1–4 por trayecto', 'Las paradas están a 3–6 km entre sí.'];
  var BALLOON = ['Globo aerostático', '€60–120 por persona', 'Vuelo compartido de 45–60 min con traslado. Depende del viento: reserva con reembolso y confirma seguro. Estimado: €80.'];
  var LX_TEMPLE = ['Templo de Luxor', '~€9', 'Abre hasta la noche; iluminado merece la pena.'];
  var KARNAK = ['Templo de Karnak', '~€11', 'Calculad 3 h.'];
  var LX_FOOD = ['Cena junto al Nilo', '€10–20 por persona', 'Terrazas en la Corniche o en la orilla oeste.'];
  var LX_TAXI = ['Taxi en Luxor', '€2–5 por trayecto', 'Pacta el precio antes de subir.'];
  var MADRID_DINNER = ['Cena en el aeropuerto', '€10–20', 'Hay tiempo de sobra antes del vuelo de las 22:25.'];
  var BIG_BAGS = ['Maletas', '', 'Comprueba el equipaje incluido en el vuelo interno: suele ser menor que el del internacional.'];

  var OPTS = {
    jue25: {
      trans: [
        ['Uber o Careem', '€10–18 por coche', 'Pídelo en la app al salir de la terminal. Unos 45–60 min hasta el centro.'],
        ['Traslado privado con cartel', '€20–30 por coche', 'Lo reserva el hotel. Es lo más cómodo tras un vuelo nocturno.']
      ],
      tick: [
        ['Visado a la llegada', '~€23', 'US$25 en ventanilla de banco antes de inmigración, o e-visa online. Pasaporte con 6 meses de validez.'],
        ['eSIM o SIM local', '€8–15', 'Opcional. Compra la eSIM antes de salir.']
      ],
      food: [
        ['Cena ligera cerca del hotel', '€6–12', 'Koshari, ta’amiya, ful o shawarma.'],
        ['Primer día', '', 'Agua embotellada y sin hielo ni ensaladas crudas hasta que el estómago se adapte.']
      ],
      sleep: SLEEP.cairo
    },
    vie26: {
      trans: [
        ['Uber o Careem hotel ⇄ GEM', '€5–8 por trayecto', 'Unos 45–60 min desde el centro.'],
        ['A la rave y vuelta', '€6–10 por trayecto', 'De madrugada pide el coche con antelación.']
      ],
      tick: [GEM, ['Entrada de la rave', '€120', 'Guarda la entrada o el QR antes de salir.']],
      food: [
        ['Cafetería del GEM o cercanías', '€8–15', 'Práctica para volver pronto al hotel.'],
        ['Antes de la rave', '€4–8', 'Algo rápido; lleva agua.']
      ]
    },
    sab27b: {
      trans: [ALEX_TRAIN, ['Coche privado todo el día', '€70–100', 'Ida y vuelta (~440 km) con paradas. Más flexible tras la rave.'], ALEX_TAXI],
      tick: ALEX_TICK,
      food: [ALEX_FOOD, ['Cena en ruta o en El Cairo', '€8–15', 'Llegáis hacia las 21:30.']]
    },
    sab27a: {
      trans: [
        ['Uber o Careem hotel → Giza', '€5–8 por coche', 'Unos 45–60 min.'],
        ['Giza → Old Cairo', '€5–9 por coche', 'Con tráfico de tarde, cerca de 1 h.']
      ],
      tick: [PYR, ['Khan el-Khalili', 'Gratis', 'Regatea entre un 30% y un 50% del primer precio.'], ['Té y shisha en El Fishawy', '€1–6', 'Té de menta €1–2, shisha €3–6.']],
      food: [['Cena en Old Cairo', '€12–20', 'Café Naguib Mahfouz u otros restaurantes del bazar.'], ['Comida', '€6–12', 'Antes de salir hacia Giza.']]
    },
    dom28b: {
      trans: [
        ['Conductor privado hotel → pirámides → Fayún', '€45–70 por coche', 'Con las maletas en el maletero. Acordad también la mañana del 29.']
      ],
      tick: [PYR, ['Talleres de cerámica de Tunis', 'Gratis', 'Se entra libremente; las piezas se compran en el taller.']],
      food: [
        ['Comida en Tunis Village', '€8–15', 'Pato o paloma a la brasa, platos de la zona.'],
        ['Cena de cumpleaños en el alojamiento', '€20–30 por persona', 'Pide el menú y la tarta con antelación. Estimado: €25.']
      ],
      sleep: SLEEP.fayum
    },
    dom28a: {
      trans: [ALEX_TRAIN, ALEX_TAXI],
      tick: ALEX_TICK.concat([['Catacumbas de Kom el-Shoqafa', '~€6', 'Cierran a media tarde.']]),
      food: [ALEX_FOOD, BOAT_DINNER]
    },
    lun29b: {
      trans: [
        ['Conductor Fayún → Wadi El Rayan → aeropuerto', '€60–90 por coche', 'Unas 3 h desde Fayún hasta la terminal. Salid con margen.'],
        ['Vuelo El Cairo → Luxor', '€60–130 por persona', 'EgyptAir o Air Cairo, cerca de 1 h. Estimado: €90.'],
        BIG_BAGS
      ],
      tick: [['Wadi El Rayan', '~€5', 'Área protegida con cascadas y dunas.'], LX_TEMPLE],
      food: [['Comida en ruta', '€6–12', 'O en el aeropuerto de El Cairo.'], LX_FOOD],
      sleep: SLEEP.luxor
    },
    lun29a: {
      trans: [
        ['Vuelo El Cairo → Luxor', '€60–130 por persona', 'Primera hora, cerca de 1 h. Estimado: €90.'],
        ['Taxi al aeropuerto de El Cairo', '€8–15 por coche', 'Pedidlo la víspera para las 4:30.'],
        LX_TAXI, BIG_BAGS
      ],
      tick: [KARNAK, LX_TEMPLE],
      food: [['Comida cerca del hotel', '€8–15', 'Algo ligero antes de la siesta.'], LX_FOOD],
      sleep: SLEEP.luxor
    },
    mar30: {
      trans: [
        ['Coche con conductor en la orilla oeste', '€30–45 por coche', 'Recoge tras el globo y espera en cada yacimiento.'],
        ['Barca pública entre orillas', '<€1', 'Alternativa al puente para cruzar el Nilo.'],
        LX_TAXI
      ],
      tick: [
        BALLOON,
        ['Valle de los Reyes', '~€13', 'Incluye tres tumbas; las premium (Tutankamón, Seti I) se pagan aparte.'],
        ['Hatshepsut y Medinet Habu', '~€8 y ~€4', 'Los Colosos de Memnón son gratis. Lleva tarjeta: muchas taquillas no aceptan efectivo.'],
        ['Faluca', '€10–20 por barca', 'Pacta precio total y duración.']
      ],
      food: [['Comida en la orilla oeste', '€8–15', 'Restaurantes junto a Medinet Habu.'], LX_FOOD]
    },
    mie31b: {
      trans: [
        LX_TAXI,
        ['Vuelo Luxor → El Cairo', '€60–130 por persona', 'Hacia las 14:30, cerca de 1 h. Estimado: €90.'],
        BIG_BAGS
      ],
      tick: [KARNAK],
      food: [['Comida antes de volar', '€8–15', 'Cerca del hotel.'], MADRID_DINNER]
    },
    mie31a: {
      trans: [
        ['Coche privado Luxor → Asuán', '€70–100 por coche', '3–3,5 h. Que os deje en el aeropuerto de Asuán. Estimado: €40 por persona.'],
        ['Barcas a Philae y Elefantina', '€10–20 por barca', 'Pacta precio total con espera.'],
        ['Vuelo Asuán → El Cairo', '€70–140 por persona', 'Cerca de 1,5 h. Elige el que deje más margen para el de Madrid. Estimado: €100.'],
        BIG_BAGS
      ],
      tick: [['Templo de Philae', '~€10', 'La barca se paga aparte.'], ['Pueblo nubio', 'Gratis', 'Se visita en barca desde Asuán o Elefantina.']],
      food: [['Comida junto al Nilo', '€8–15', 'En el pueblo nubio o cerca del embarcadero.'], MADRID_DINNER]
    }
  };

  OPTS.jue25a = OPTS.jue25;
  OPTS.vie26a = {
    trans: OPTS.vie26.trans,
    tick: [GEM, ['ANYMA en las Pirámides', '~€120', 'Precio estimado. Mayores de 21 años; guardad el QR antes de salir.']],
    food: OPTS.vie26.food
  };
  OPTS.sab27a = {
    trans: [['Uber o Careem hotel → Giza', '€5–8 por coche', 'Unos 45–60 min.'], ['Giza → punto de encuentro', '€5–9 por coche', 'Con tráfico de tarde, cerca de 1 h.']],
    tick: [PYR, ['Excursión organizada', '~€40', 'Quad, Khan el-Khalili, faluca y El Cairo antiguo. Confirmad duración e inclusiones.']],
    food: [['Comida cerca de Giza', '€6–12', 'Rápida, antes del punto de encuentro.'], ['Cena', '€8–15', 'En el centro, al volver.']]
  };
  OPTS.dom28a = {
    trans: [['Vuelo El Cairo → Luxor', '€143 por persona', 'Reservado. Cerca de 1 h.'], LX_TAXI, BIG_BAGS],
    tick: [KARNAK, LX_TEMPLE],
    food: [['Comida al llegar', '€8–15', 'Cerca del hotel.'], LX_FOOD],
    sleep: SLEEP.luxor
  };
  OPTS.lun29a = {
    trans: [
      ['Coche privado Luxor → Hurghada', '€130–170 por coche', 'Entre 4 y 5 h. Estimado: €70 por persona.'],
      ['Coche con conductor en la orilla oeste', '€30–45 por coche', 'Espera en cada yacimiento.']
    ],
    tick: [['Globo aerostático', '€65 por persona', 'Reservado para las 4:30 en GetYourGuide. Unos 30 min de vuelo, con recogida en el hotel; depende del viento. Cancelación gratuita hasta 24 h antes.'], ['Valle de los Reyes', '~€13', 'Las tumbas premium se pagan aparte.'], ['Templo de Hatshepsut', '~€8', 'Opcional.']],
    food: [['Comida en la orilla oeste', '€8–15', 'Antes de salir hacia Hurghada.'], ['Cena junto al mar', '€10–20', 'Al llegar.']],
    sleep: SLEEP.hurghada
  };
  OPTS.mar30a = {
    trans: [['Taxi en Hurghada', '€2–6 por trayecto', 'Pactad el precio antes de subir.']],
    tick: [['Excursión en yate con snorkel', '€50 por persona', 'Reservada, de 8:30 a 16:30. Incluye desayuno, comida y equipo de snorkel.'], ['Tasa de la reserva natural', '€5 por persona', 'No incluida en la excursión. En efectivo, con Visa o por enlace de pago.']],
    food: [['Cena en el puerto deportivo', '€10–20', 'Hurghada Marina.']],
    sleep: SLEEP.hurghada
  };
  OPTS.mie31a = {
    trans: [['Vuelo Hurghada → El Cairo', '€108 por persona', 'Reservado. Cerca de 1 h.'], ['Taxi a Almaza y al aeropuerto', '€5–12 por coche', 'City Centre Almaza está cerca del aeropuerto.'], ['Maletas', '', 'Preguntad por consigna o llevadlas con vosotros en el centro comercial.']],
    food: [['Comida en City Centre Almaza', '€10–20', 'Hay restaurantes y cafés.'], ['Cena en el aeropuerto', '€10–20', 'Antes del vuelo de las 22:00.']]
  };

  /* ---------- Geografía (lon, lat) ---------- */
  var P = {
    air: { lon: 31.405, lat: 30.112, l: 'Aeropuerto CAI', full: 'Aeropuerto de El Cairo (CAI)', t: 'hub' },
    hz: { lon: 31.2195, lat: 30.0625, l: 'Hotel El Cairo', full: 'Hotel en El Cairo (Zamalek / Downtown)', t: 'hotel' },
    gem: { lon: 31.1166, lat: 29.9941, l: 'GEM', full: 'Grand Egyptian Museum', t: 'mus' },
    rave: { lon: 31.1298, lat: 29.9762, l: 'Rave', full: 'Rave en el complejo de las Grandes Pirámides de Guiza (punto aproximado)', t: 'party' },
    piram: { lon: 31.1342, lat: 29.9792, l: 'Gran Pirámide', full: 'Gran Pirámide de Keops', t: 'pyr' },
    esf: { lon: 31.1376, lat: 29.9753, l: 'Esfinge', full: 'Gran Esfinge', t: 'pyr' },
    khan: { lon: 31.2625, lat: 30.0478, l: 'Khan el-Khalili', full: 'Old Cairo: Khan el-Khalili y El Fishawy', t: 'mon' },
    cena: { lon: 31.2255, lat: 30.056, l: 'Cena en barca', full: 'Cena de cumpleaños en barca por el Nilo', t: 'food' },
    ram: { lon: 31.2465, lat: 30.0626, l: 'Ramsés', full: 'Estación de Ramsés (El Cairo)', t: 'hub' },
    ben: { lon: 31.19, lat: 30.46, l: 'Benha', full: 'Benha', t: 'sm' },
    tan: { lon: 31.0, lat: 30.79, l: 'Tanta', full: 'Tanta', t: 'sm' },
    dam: { lon: 30.47, lat: 31.04, l: 'Damanhur', full: 'Damanhur', t: 'sm' },
    alx: { lon: 29.906, lat: 31.193, l: 'Estación Misr', full: 'Estación Misr (Alejandría)', t: 'hub' },
    alxr: { lon: 29.906, lat: 31.193, l: 'Alejandría', full: 'Alejandría (estación Misr)', t: 'hub' },
    bib: { lon: 29.9092, lat: 31.2087, l: 'Biblioteca', full: 'Biblioteca de Alejandría', t: 'mus' },
    qai: { lon: 29.8855, lat: 31.2138, l: 'Qaitbay', full: 'Ciudadela de Qaitbay', t: 'mon' },
    mar: { lon: 29.8905, lat: 31.208, l: 'Marisco', full: 'Comida de marisco en la Corniche', t: 'food' },
    kom: { lon: 29.8934, lat: 31.1779, l: 'Kom el-Shoqafa', full: 'Catacumbas de Kom el-Shoqafa', t: 'pyr' },
    tunis: { lon: 30.478, lat: 29.398, l: 'Tunis Village', full: 'Tunis Village (Fayún)', t: 'hotel' },
    qarun: { lon: 30.56, lat: 29.445, l: 'Lago Qarun', full: 'Atardecer en el lago Qarun', t: 'hub' },
    rayan: { lon: 30.415, lat: 29.205, l: 'Wadi El Rayan', full: 'Cascadas y dunas de Wadi El Rayan', t: 'hub' },
    lxr: { lon: 32.707, lat: 25.671, l: 'Aeropuerto LXR', full: 'Aeropuerto de Luxor (LXR)', t: 'hub' },
    lxh: { lon: 32.646, lat: 25.694, l: 'Hotel Luxor', full: 'Hotel en Luxor, orilla este', t: 'hotel' },
    lxt: { lon: 32.6391, lat: 25.6995, l: 'Templo de Luxor', full: 'Templo de Luxor', t: 'mon' },
    kar: { lon: 32.6573, lat: 25.7188, l: 'Karnak', full: 'Templo de Karnak', t: 'mon' },
    bal: { lon: 32.617, lat: 25.709, l: 'Globo', full: 'Globo aerostático sobre la orilla oeste (despegue aproximado)', t: 'party' },
    vok: { lon: 32.6014, lat: 25.7402, l: 'Valle de los Reyes', full: 'Valle de los Reyes', t: 'pyr' },
    hat: { lon: 32.6075, lat: 25.7372, l: 'Hatshepsut', full: 'Templo de Hatshepsut', t: 'mon' },
    mem: { lon: 32.6105, lat: 25.7206, l: 'Memnón', full: 'Colosos de Memnón', t: 'mon' },
    hab: { lon: 32.6008, lat: 25.7197, l: 'Medinet Habu', full: 'Templo de Medinet Habu', t: 'mon' },
    flx: { lon: 32.632, lat: 25.69, l: 'Faluca', full: 'Faluca al atardecer en Luxor', t: 'hub' },
    lxc: { lon: 32.648, lat: 25.706, l: 'Cena', full: 'Cena junto al Nilo en Luxor', t: 'food' },
    asw: { lon: 32.82, lat: 23.964, l: 'Aeropuerto ASW', full: 'Aeropuerto de Asuán (ASW)', t: 'hub' },
    phi: { lon: 32.8844, lat: 24.0257, l: 'Philae', full: 'Templo de Philae', t: 'mon' },
    ele: { lon: 32.886, lat: 24.085, l: 'Elefantina', full: 'Isla Elefantina', t: 'mon' },
    nub: { lon: 32.866, lat: 24.064, l: 'Pueblo nubio', full: 'Pueblo nubio de Gharb Soheil', t: 'hub' }
  };

  P.kombo = { lon: 32.928, lat: 24.452, l: 'Kom Ombo', full: 'Templo de Kom Ombo', t: 'mon' };
  P.edfu = { lon: 32.873, lat: 24.978, l: 'Edfu', full: 'Templo de Edfu', t: 'mon' };

  P.hrg = { lon: 33.815, lat: 27.235, l: 'Hotel Hurghada', full: 'Hotel en Hurghada (zona aproximada)', t: 'hotel' };
  P.mrn = { lon: 33.838, lat: 27.224, l: 'Marina', full: 'Puerto deportivo de Hurghada', t: 'food' };
  P.snk = { lon: 33.945, lat: 27.21, l: 'Giftun', full: 'Snorkel junto a las islas Giftun (punto aproximado)', t: 'party' };
  P.hga = { lon: 33.799, lat: 27.178, l: 'Aeropuerto HRG', full: 'Aeropuerto de Hurghada (HRG)', t: 'hub' };
  P.alm = { lon: 31.362, lat: 30.086, l: 'Almaza', full: 'City Centre Almaza', t: 'food' };

  var NILE = [[31.125, 30.19], [31.17, 30.14], [31.215, 30.10], [31.22, 30.075], [31.225, 30.05], [31.228, 30.03], [31.23, 30.01], [31.235, 29.99], [31.25, 29.96], [31.265, 29.92], [31.28, 29.88], [31.285, 29.84], [31.285, 29.78], [31.28, 29.74],
    [31.25, 29.50], [31.10, 29.07], [30.90, 28.50], [30.75, 28.10], [30.85, 27.75], [31.18, 27.18], [31.70, 26.56], [32.00, 26.33], [32.25, 26.05], [32.72, 26.17], [32.75, 25.95], [32.69, 25.78], [32.665, 25.75], [32.652, 25.727], [32.636, 25.70], [32.62, 25.672], [32.60, 25.64], [32.55, 25.45], [32.55, 25.29], [32.87, 24.98], [32.93, 24.70], [32.945, 24.45], [32.89, 24.20], [32.892, 24.09], [32.875, 24.04], [32.878, 23.97], [32.89, 23.85]];
  var LAKES = [
    [[30.36, 29.47], [30.48, 29.43], [30.62, 29.45], [30.74, 29.49], [30.84, 29.53], [30.70, 29.54], [30.52, 29.51], [30.40, 29.50]],
    [[30.36, 29.27], [30.42, 29.23], [30.46, 29.25], [30.41, 29.30]],
    [[30.38, 29.17], [30.44, 29.15], [30.45, 29.20], [30.40, 29.21]]
  ];
  var REDSEA = [[32.55, 29.95], [32.35, 29.60], [32.65, 29.10], [33.10, 28.40], [33.60, 27.80], [33.70, 27.45], [33.79, 27.30], [33.842, 27.228], [33.828, 27.16], [33.87, 27.05], [33.95, 26.85], [34.00, 26.60], [34.30, 26.00], [34.90, 25.10], [35.50, 24.00], [37.0, 24.0], [37.0, 28.0], [34.75, 28.1], [34.25, 27.75], [33.60, 28.30], [33.20, 28.80], [32.75, 29.60]];
  var RES = [[31.125, 30.19], [31.05, 30.45], [30.95, 30.65], [30.82, 30.82], [30.6, 31.0], [30.45, 31.25], [30.40, 31.45]];
  var DAM = [[31.125, 30.19], [31.25, 30.45], [31.35, 30.75], [31.38, 31.04], [31.55, 31.3], [31.75, 31.45]];
  var DELTA = RES.concat([[30.40, 31.52], [31.8, 31.52]], DAM.slice().reverse());
  var SEA = {
    reg: [[29.6, 31.10], [29.70, 31.10], [29.80, 31.14], [29.90, 31.21], [30.00, 31.28], [30.07, 31.32], [30.20, 31.40], [30.40, 31.48], [30.60, 31.52], [31.95, 31.52], [31.95, 32.2], [29.6, 32.2]],
    city: [[29.85, 31.232], [29.85, 31.20], [29.872, 31.2085], [29.884, 31.2128], [29.8875, 31.2145], [29.8925, 31.2095], [29.8965, 31.202], [29.901, 31.2], [29.906, 31.2045], [29.9095, 31.2088], [29.925, 31.215], [29.955, 31.226], [29.955, 31.232]]
  };
  var NAMES = { jue25a: 'Jue 25', vie26a: 'Vie 26', mar30a: 'Mar 30', jue25: 'Jue 25', vie26: 'Vie 26', sab27b: 'Sáb 27', sab27a: 'Sáb 27', dom28b: 'Dom 28', dom28a: 'Dom 28', lun29b: 'Lun 29', lun29a: 'Lun 29', mar30: 'Mar 30', mie31b: 'Mié 31', mie31a: 'Mié 31' };

  /* t: hw autopista, main vía principal, st calle histórica, rail vía férrea */
  var ROADS = [
    { n: 'Ring Road', t: 'hw', minS: 10, p: [[31.27, 29.935], [31.33, 29.955], [31.385, 30.02], [31.405, 30.085], [31.34, 30.13], [31.25, 30.14], [31.17, 30.115], [31.105, 30.07], [31.095, 30.01], [31.13, 29.95], [31.2, 29.925], [31.27, 29.935]], lbl: [31.255, 30.1425, 0, -6] },
    { n: 'Salah Salem – Autostrad', t: 'hw', minS: 10, p: [[31.262, 30.026], [31.29, 30.045], [31.33, 30.075], [31.37, 30.10], [31.409, 30.112]], lbl: [31.335, 30.067, -8, 22, 'end'] },
    { n: 'Autopista 6 de Octubre', t: 'hw', minS: 10, p: [[31.275, 30.045], [31.24, 30.052], [31.20, 30.053], [31.17, 30.05]], lbl: [31.185, 30.0555, 0, -6] },
    { n: 'Av. de las Pirámides', t: 'main', minS: 10, p: [[31.208, 30.012], [31.17, 30.002], [31.134, 29.987]], lbl: [31.17, 30.002, 0, 22] },
    { n: 'Corniche del Nilo', t: 'main', minS: 10, p: [[31.232, 29.985], [31.232, 30.0], [31.2315, 30.025], [31.2305, 30.05], [31.2325, 30.075]], lbl: [31.2325, 30.018, 14, 0, 'start'], lblMin: 40 },
    { n: 'Carretera de Saqqara', t: 'main', minS: 10, p: [[31.17, 30.003], [31.185, 29.95], [31.205, 29.90], [31.216, 29.871], [31.2095, 29.80]], lbl: [31.185, 29.95, -12, 0, 'end'] },
    { n: 'Autostrad sur', t: 'main', minS: 10, p: [[31.262, 30.026], [31.265, 29.995], [31.258, 29.97], [31.25, 29.94]], lbl: null },
    { n: 'Calle Al-Muizz', t: 'st', minS: 30, p: [[31.2635, 30.048], [31.259, 30.04], [31.2595, 30.031]], lbl: null },
    { n: 'Carretera El Cairo – Fayún', t: 'hw', minS: 0, maxS: 20, p: [[31.134, 29.987], [31.05, 29.93], [30.98, 29.75], [30.90, 29.50], [30.84, 29.32]], lbl: [30.98, 29.75, 12, 0, 'start'], lblMin: 3 },
    { n: 'Fayún – Tunis', t: 'main', minS: 3, maxS: 30, p: [[30.84, 29.32], [30.70, 29.34], [30.58, 29.38], [30.478, 29.398]], lbl: null },
    { n: 'Pista a Wadi El Rayan', t: 'main', minS: 3, maxS: 30, p: [[30.478, 29.398], [30.46, 29.31], [30.415, 29.205]], lbl: null },
    { n: 'Carretera Luxor – Asuán', t: 'hw', minS: 0, maxS: 8, p: [[32.65, 25.69], [32.58, 25.29], [32.89, 24.98], [32.96, 24.47], [32.93, 24.09], [32.89, 24.03]], lbl: [32.96, 24.47, 14, 0, 'start'] },
    { n: 'Carretera de la orilla oeste', t: 'main', minS: 30, p: [[32.628, 25.718], [32.611, 25.722], [32.601, 25.72], [32.606, 25.732], [32.61, 25.743], [32.6014, 25.7402]], lbl: null },
    { n: 'Autopista del Desierto (El Cairo – Alejandría)', t: 'hw', minS: 0, maxS: 8, p: [[31.10, 30.02], [30.75, 30.20], [30.35, 30.42], [30.05, 30.72], [29.92, 31.0], [29.93, 31.16]], lbl: [30.33, 30.42, 14, 20, 'start'], lblMin: 1.5 },
    { n: 'Corniche de Alejandría', t: 'main', minS: 40, p: [[29.8885, 31.2125], [29.8935, 31.208], [29.8985, 31.2005], [29.904, 31.201], [29.909, 31.207], [29.925, 31.2135], [29.953, 31.224]], lbl: [29.935, 31.2175, 0, 26], lblMin: 40 },
    { n: 'Av. Horreya (aprox.)', t: 'main', minS: 40, p: [[29.8985, 31.201], [29.91, 31.1945], [29.923, 31.1885], [29.953, 31.172]], lbl: [29.93, 31.1855, 0, 24] },
    { n: 'Vía férrea a El Cairo', t: 'rail', minS: 40, p: [[29.9063, 31.193], [29.93, 31.18], [29.955, 31.17]], lbl: [29.935, 31.1775, 0, 24] },
    { n: 'Av. Gamal Abdel Nasser (aprox.)', t: 'main', minS: 40, p: [[29.8985, 31.201], [29.8935, 31.19], [29.8934, 31.1779], [29.89, 31.168]], lbl: null }
  ];
  var GEO = [
    { t: 'Mar Mediterráneo', p: [29.78, 31.44], maxS: 8 },
    { t: 'Delta del Nilo', p: [31.0, 31.15], maxS: 8 },
    { t: 'Desierto occidental', p: [30.2, 30.1], minS: 1.5, maxS: 8 },
    { t: 'Desierto occidental', p: [29.6, 27.0], maxS: 1.5 },
    { t: 'Nilo', p: [31.285, 29.83], minS: 10, maxS: 40 },
    { t: 'Mar Mediterráneo', p: [29.86, 31.226], minS: 40 },
    { t: 'Mar Rojo', p: [35.2, 26.2], maxS: 8 },
    { t: 'Lago Qarun', p: [30.68, 29.485], minS: 3, maxS: 30 },
    { t: 'Nilo', p: [32.624, 25.668], minS: 10 },
    { t: 'Puerto Este', p: [29.9, 31.212], minS: 40 }
  ];

  /* ---------- Mapas por día ---------- */
  var toCentre = [[31.208, 30.012], [31.205, 30.05]];
  var trainMap = { title: 'En tren de El Cairo a Alejandría', box: [29.75, 31.65, 31.5, 29.95], mode: 'rail',
    route: ['ram', 'ben', 'tan', 'dam', 'alxr'],
    lab: { ram: [-16, 6, 'end'], ben: [-16, 5, 'end'], tan: [-16, 5, 'end'], dam: [16, 22, 'start'], alxr: [18, 26, 'start'] } };
  var luxorFlight = { title: 'Vuelo de El Cairo a Luxor', box: [27.5, 36, 30.6, 25.2], mode: 'air', route: ['air', 'lxr'],
    lab: { air: [16, 6, 'start'], lxr: [16, 6, 'start'] } };
  var homeFlight = function (from, title) {
    return { title: title, box: [27.5, 36, 30.6, 23.4], mode: 'air', route: [from, 'air'],
      lab: { air: [16, 6, 'start'], lxr: [16, 6, 'start'], asw: [-16, 6, 'end'] } };
  };
  var alexBox = [29.86, 29.955, 31.225, 31.165];
  var MAPS = {
    jue25: [{ title: 'Del aeropuerto al centro', box: [31.17, 31.45, 30.14, 30.0], mode: 'car',
      route: ['air', [31.37, 30.10], [31.33, 30.075], [31.29, 30.045], [31.24, 30.052], 'hz'],
      lab: { air: [-16, -6, 'end'], hz: [-16, 28, 'end'] } }],
    vie26: [{ title: 'Museo, hotel y rave', box: [31.08, 31.30, 30.10, 29.94], mode: 'car',
      route: ['hz'].concat(toCentre.slice().reverse(), [[31.17, 30.002], [31.134, 29.987], 'gem', [31.134, 29.987], [31.17, 30.002]], toCentre, ['hz'], toCentre.slice().reverse(), [[31.17, 30.002], 'rave']),
      lab: { hz: [16, 5, 'start'], gem: [-16, -12, 'end'], rave: [-16, 24, 'end'] },
      note: 'El punto exacto de la rave es aproximado. La vuelta de madrugada repite el trayecto.' }],
    sab27b: [trainMap,
      { title: 'Alejandría: Corniche, fuerte y biblioteca', box: alexBox, mode: 'car', city: true,
        route: ['alx', [29.8985, 31.2005], [29.8935, 31.208], 'mar', 'qai', [29.8935, 31.208], [29.8985, 31.2005], [29.904, 31.201], 'bib', [29.904, 31.2015], 'alx'],
        lab: { alx: [18, 8, 'start'], bib: [18, -10, 'start'], qai: [-16, -14, 'start'], mar: [16, 22, 'start'] },
        note: 'La vuelta en tren repite el trayecto del primer mapa.' }],
    sab27a: [{ title: 'Pirámides, Esfinge y El Cairo antiguo', box: [31.08, 31.30, 30.10, 29.94], mode: 'car',
      route: ['hz'].concat(toCentre.slice().reverse(), [[31.17, 30.002], 'piram', 'esf', [31.17, 30.002]], toCentre, [[31.24, 30.052], 'khan', 'hz']),
      lab: { hz: [-16, -8, 'end'], piram: [-16, -16, 'end'], esf: [16, 28, 'start'], khan: [-6, 32, 'end'] } }],
    dom28b: [{ title: 'De las pirámides a Fayún', box: [30.3, 31.3, 30.09, 29.3], mode: 'car',
      route: ['hz', [31.208, 30.012], 'piram', 'esf', [31.05, 29.93], [30.98, 29.75], [30.90, 29.50], [30.84, 29.32], [30.58, 29.38], 'tunis', 'qarun'],
      lab: { hz: [-4, -18, 'end'], piram: [-16, -12, 'end'], esf: [14, 26, 'start'], tunis: [-6, 30, 'middle'], qarun: [16, -8, 'start'] } }],
    dom28a: [luxorFlight,
      { title: 'Luxor: Karnak y templo de Luxor', box: [32.60, 32.74, 25.735, 25.66], mode: 'car', route: ['lxr', 'lxh', 'kar', 'lxt', 'lxh'],
        lab: { lxr: [-10, -18, 'end'], lxh: [16, 22, 'start'], kar: [16, 5, 'start'], lxt: [-16, -10, 'end'] } }],
    lun29b: [
      { title: 'De Wadi El Rayan al aeropuerto', box: [30.2, 31.6, 30.2, 29.1], mode: 'car',
        route: ['tunis', 'rayan', [30.46, 29.31], [30.58, 29.38], [30.84, 29.32], [30.90, 29.50], [30.98, 29.75], [31.05, 29.93], [31.2, 29.93], [31.33, 29.955], [31.385, 30.02], 'air'],
        lab: { tunis: [-16, -6, 'end'], rayan: [16, 8, 'start'], air: [-16, -8, 'end'] } },
      luxorFlight,
      { title: 'Noche en Luxor', box: [32.60, 32.74, 25.73, 25.66], mode: 'car', route: ['lxr', 'lxh', 'lxt'],
        lab: { lxr: [-10, -18, 'end'], lxh: [16, 22, 'start'], lxt: [-16, -10, 'end'] } }],
    lun29a: [
      { title: 'Globo y orilla oeste', box: [32.56, 32.68, 25.752, 25.682], mode: 'car', route: ['lxh', 'bal', 'vok', 'hat', 'lxh'],
        lab: { lxh: [16, 5, 'start'], bal: [16, 22, 'start'], vok: [-16, -8, 'end'], hat: [16, 14, 'start'] },
        note: 'Los cruces del Nilo van en línea recta.' },
      { title: 'De Luxor a Hurghada', box: [31.9, 35.0, 27.6, 25.4], mode: 'car', route: ['lxh', [32.72, 26.17], [33.30, 26.50], [33.93, 26.75], [33.87, 27.05], 'hrg'],
        lab: { lxh: [16, 6, 'start'], hrg: [-16, -6, 'end'] } }],
    mar30a: [{ title: 'Barco por el Mar Rojo', box: [33.75, 34.01, 27.28, 27.16], mode: 'boat', sea: true, route: ['mrn', 'snk', 'mrn'],
      lab: { mrn: [-16, -10, 'end'], snk: [-16, 24, 'end'] }, note: 'El barco sale de la playa de Adén, no del puerto deportivo; el recorrido es aproximado y no muestra todas las paradas.' }],
    mar30: [{ title: 'Globo y orilla oeste', box: [32.56, 32.68, 25.752, 25.682], mode: 'car',
      route: ['lxh', 'bal', 'vok', 'hat', 'mem', 'hab', 'lxh', 'flx', 'lxc'],
      lab: { lxh: [16, 5, 'start'], bal: [16, 22, 'start'], vok: [-16, -8, 'end'], hat: [16, 14, 'start'], mem: [16, -8, 'start'], hab: [-16, 14, 'end'], flx: [-16, 18, 'end'], lxc: [16, -8, 'start'] },
      note: 'Los cruces del Nilo van en línea recta: en barca o por el puente, que alarga el trayecto unos 15 km.' }],
    mie31b: [
      { title: 'Karnak y aeropuerto', box: [32.60, 32.74, 25.735, 25.66], mode: 'car', route: ['lxh', 'kar', 'lxh', 'lxr'],
        lab: { lxh: [-16, 6, 'end'], kar: [16, 5, 'start'], lxr: [-10, -18, 'end'] } },
      homeFlight('lxr', 'Vuelo de Luxor a El Cairo')],
    mie31a: [
      { title: 'Del hotel al aeropuerto de Hurghada', box: [33.73, 33.91, 27.26, 27.16], mode: 'car', sea: true, route: ['hrg', 'hga'],
        lab: { hrg: [-16, -6, 'end'], hga: [-16, 8, 'end'] } },
      { title: 'Vuelo de Hurghada a El Cairo', box: [29, 36, 30.6, 26.4], mode: 'air', route: ['hga', 'air'],
        lab: { air: [16, 6, 'start'], hga: [-16, 6, 'end'] } },
      { title: 'Compras en Almaza', box: [31.31, 31.45, 30.13, 30.06], mode: 'car', route: ['air', 'alm', 'air'],
        lab: { air: [-16, -10, 'end'], alm: [-16, 6, 'end'] } }]
  };

  MAPS.jue25a = MAPS.jue25;
  MAPS.vie26a = MAPS.vie26;

  /* ---------- Lugares: foto y por qué ir ---------- */
  var PLACE = {
 "air": {
  "img": "air",
  "why": "Es la puerta de entrada y de salida: llegáis el 25 a las 21:25 y voláis a Madrid el 31 a las 22:25."
 },
 "gem": {
  "img": "gem",
  "why": "El mayor museo arqueológico del mundo dedicado a una sola civilización. Reúne el tesoro completo de Tutankamón y está a 10 min de las pirámides."
 },
 "rave": {
  "img": "giza",
  "why": "Una rave en el complejo de las Grandes Pirámides de Guiza: bailar con las pirámides de fondo."
 },
 "piram": {
  "img": "piram",
  "why": "La única maravilla del mundo antiguo que sigue en pie. Se levantó hacia el 2560 a. C. para Keops y aún mide casi 139 m."
 },
 "esf": {
  "img": "esf",
  "why": "Escultura monumental de unos 73 m de largo tallada en la roca, junto a la pirámide de Kefrén. Es la foto clásica de Giza."
 },
 "khan": {
  "img": "khan",
  "why": "Bazar fundado en el siglo XIV en el corazón del Cairo islámico: especias, joyería y el café histórico El Fishawy."
 },
 "cena": {
  "img": "cena",
  "why": "Cenar navegando por el Nilo, con las luces de El Cairo alrededor, para celebrar el cumpleaños."
 },
 "ram": {
  "img": "ram",
  "why": "Principal estación de El Cairo y salida de los trenes a Alejandría. Conviene llegar con tiempo y los billetes ya comprados."
 },
 "alx": {
  "img": "alx",
  "why": "Segunda ciudad de Egipto, fundada por Alejandro Magno en el 331 a. C. Aporta otro ambiente: mar, marisco y brisa mediterránea."
 },
 "alxr": {
  "img": "alx",
  "why": "Segunda ciudad de Egipto, fundada por Alejandro Magno en el 331 a. C. Aporta otro ambiente: mar, marisco y brisa mediterránea."
 },
 "ben": {
  "img": null,
  "why": "Parada del tren entre El Cairo y Alejandría."
 },
 "tan": {
  "img": null,
  "why": "Parada del tren entre El Cairo y Alejandría."
 },
 "dam": {
  "img": null,
  "why": "Parada del tren entre El Cairo y Alejandría."
 },
 "bib": {
  "img": "bib",
  "why": "Biblioteca moderna que rinde homenaje a la antigua Biblioteca de Alejandría. Su edificio circular y sus muros con escrituras de muchos idiomas son únicos."
 },
 "qai": {
  "img": "qai",
  "why": "Fuerte del siglo XV levantado sobre el solar del antiguo Faro de Alejandría, otra maravilla antigua, con piedras del propio faro."
 },
 "mar": {
  "img": null,
  "why": "Alejandría es famosa por su pescado y marisco fresco, y comer frente al puerto forma parte de la visita."
 },
 "kom": {
  "img": "kom",
  "why": "Catacumbas de los siglos I–II con una mezcla única de estilos egipcio, griego y romano. Se baja por una escalera de caracol."
 },
 "hz": {
  "img": "zam",
  "why": "Zamalek y Downtown quedan cerca del Nilo, de la estación de Ramsés y de Old Cairo: una base cómoda para casi todas las salidas."
 },
 "tunis": {
  "img": "tunis",
  "why": "Pueblo de alfareros junto al lago Qarun, con talleres de cerámica y alojamientos tranquilos. Un respiro tras El Cairo."
 },
 "qarun": {
  "img": "qarun",
  "why": "Uno de los lagos naturales más antiguos de Egipto, con el desierto en la otra orilla. Buen sitio para el atardecer."
 },
 "rayan": {
  "img": "rayan",
  "why": "Dos lagos en pleno desierto unidos por pequeñas cascadas, rodeados de dunas."
 },
 "lxr": {
  "img": null,
  "why": "Aeropuerto pequeño y a unos 15 min del centro."
 },
 "lxh": {
  "img": null,
  "why": "En la orilla este se puede ir a pie al Templo de Luxor y a la Corniche."
 },
 "lxt": {
  "img": "lxt",
  "why": "Templo en pleno centro de la ciudad, levantado sobre todo por Amenhotep III y Ramsés II. Iluminado de noche impresiona."
 },
 "kar": {
  "img": "kar",
  "why": "El mayor complejo religioso del antiguo Egipto. Su sala hipóstila tiene 134 columnas gigantes."
 },
 "bal": {
  "img": "bal",
  "why": "Ver amanecer desde el aire los templos, los campos verdes y el Nilo: la experiencia más especial de Luxor."
 },
 "vok": {
  "img": "vok",
  "why": "La necrópolis de los faraones del Imperio Nuevo, con tumbas excavadas en la roca y pinturas que conservan el color."
 },
 "hat": {
  "img": "hat",
  "why": "Templo en terrazas al pie de un acantilado, dedicado a una de las pocas mujeres que reinaron como faraón."
 },
 "mem": {
  "img": "mem",
  "why": "Dos estatuas sedentes de Amenhotep III, de unos 18 m, que guardaban su templo funerario."
 },
 "hab": {
  "img": "hab",
  "why": "Templo funerario de Ramsés III, con relieves muy bien conservados y menos visitantes."
 },
 "flx": {
  "img": "fal",
  "why": "Barca de vela tradicional del Nilo: la forma más tranquila de ver caer el sol."
 },
 "lxc": {
  "img": null,
  "why": "Una cena tranquila junto al río para cerrar el día."
 },
 "asw": {
  "img": null,
  "why": "Desde aquí sale el vuelo de vuelta a El Cairo."
 },
 "phi": {
  "img": "phi",
  "why": "Templo de Isis trasladado piedra a piedra a otra isla para salvarlo del agua de la presa. Se llega en barca."
 },
 "ele": {
  "img": "ele",
  "why": "Isla del Nilo frente a Asuán, con ruinas antiguas y pueblos nubios."
 },
 "nub": {
  "img": "nub",
  "why": "Casas de colores junto al Nilo y cultura nubia, con té y artesanía."
 }
};
  var PH = {
 "tunis": {
  "by": "Hatem Moushir",
  "lic": "CC BY-SA 3.0"
 },
 "qarun": {
  "by": "Myousry6666",
  "lic": "CC BY-SA 4.0"
 },
 "rayan": {
  "by": "Ibrahim El-Mezayen",
  "lic": "CC BY-SA 4.0"
 },
 "lxt": {
  "by": "Marc Ryckaert",
  "lic": "CC BY 3.0"
 },
 "kar": {
  "by": "Belmahdy",
  "lic": "CC BY-SA 4.0"
 },
 "bal": {
  "by": "Wouter Hagens",
  "lic": "CC BY-SA 3.0"
 },
 "vok": {
  "by": "Vyacheslav Argenberg",
  "lic": "CC BY 4.0"
 },
 "hat": {
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0"
 },
 "mem": {
  "by": "Marc Ryckaert (MJJR)",
  "lic": "CC BY 3.0"
 },
 "hab": {
  "by": "Marc Ryckaert (MJJR)",
  "lic": "CC BY 3.0"
 },
 "phi": {
  "by": "Marc Ryckaert",
  "lic": "CC BY 3.0"
 },
 "ele": {
  "by": "Marc Ryckaert",
  "lic": "CC BY 3.0"
 },
 "nub": {
  "by": "David Broad",
  "lic": "CC BY 3.0"
 },
 "air": {
  "by": "Alensha",
  "lic": "CC BY-SA 4.0"
 },
 "giza": {
  "by": "KennyOMG",
  "lic": "CC BY-SA 4.0"
 },
 "piram": {
  "by": "Douwe C. van der Zee",
  "lic": "CC BY-SA 4.0"
 },
 "esf": {
  "by": "Hesham Ebaid",
  "lic": "CC0"
 },
 "gem": {
  "by": "Mohamed abdelzaher",
  "lic": "CC BY-SA 4.0"
 },
 "zam": {
  "by": "Abdallah (talk)",
  "lic": "CC BY-SA 3.0"
 },
 "fal": {
  "by": "Marc Ryckaert (MJJR)",
  "lic": "CC BY 3.0"
 },
 "cena": {
  "by": "Dan Lundberg",
  "lic": "CC BY-SA 2.0"
 },
 "ram": {
  "by": "Osama Khalil",
  "lic": "CC BY-SA 4.0"
 },
 "alx": {
  "by": "Francisco Anzola",
  "lic": "CC BY 2.0"
 },
 "bib": {
  "by": "Azniv Stepanian",
  "lic": "CC BY-SA 4.0"
 },
 "qai": {
  "by": "Hmkree",
  "lic": "CC BY-SA 4.0"
 },
 "kom": {
  "by": "Bilal Detailz",
  "lic": "CC BY-SA 4.0"
 },
 "khan": {
  "by": "Heba otefy",
  "lic": "CC BY-SA 4.0"
 }
};
  var EVP = {
    jue25: ['air', 'hz'], vie26: ['hz', 'gem', null, 'hz', 'rave'],
    sab27b: [null, 'ram', 'mar', 'qai', 'bib', null, 'alx'], sab27a: [null, null, null, 'piram', 'esf', null, null, 'khan', null],
    jue25a: ['air', 'hz'], vie26a: ['hz', 'gem', null, 'hz', null, 'rave'],
    dom28b: ['piram', null, 'tunis', null, 'qarun', null], dom28a: [null, 'lxr', null, 'kar', 'lxt', null],
    lun29b: ['rayan', 'air', 'lxr', 'lxt'], lun29a: [null, 'bal', null, 'vok', null, 'hat', null, 'hrg'],
    mar30a: [null, 'snk', null, 'mrn'],
    mar30: ['bal', 'vok', 'hat', 'hab', null, 'flx', 'lxc'],
    mie31b: ['kar', 'lxh', 'lxr', 'air', null], mie31a: [null, null, 'hga', null, 'air', 'alm', null, null, null]
  };

  PLACE.kombo = { img: null, why: 'Templo doble junto al Nilo, dedicado a la vez a Sobek, el dios cocodrilo, y a Horus.' };
  PLACE.edfu = { img: null, why: 'Templo de Horus, uno de los mejor conservados de Egipto.' };

  PLACE.hrg = { img: null, why: 'Base de playa en el Mar Rojo para terminar el viaje.' };
  PLACE.mrn = { img: null, why: 'Paseo marítimo con terrazas y restaurantes, bueno para la última noche.' };
  PLACE.snk = { img: null, why: 'Arrecifes de coral y agua clara para hacer snorkel o bucear.' };
  PLACE.hga = { img: null, why: 'Salida del vuelo a El Cairo.' };
  PLACE.alm = { img: null, why: 'Centro comercial cercano al aeropuerto, para compras y comida antes de volar.' };

  /* ---------- Utilidades ---------- */
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function hv(a, b) {
    var t = Math.PI / 180, dLa = (b[1] - a[1]) * t, dLo = (b[0] - a[0]) * t;
    var h = Math.pow(Math.sin(dLa / 2), 2) + Math.cos(a[1] * t) * Math.cos(b[1] * t) * Math.pow(Math.sin(dLo / 2), 2);
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }
  function fmtT(m) {
    m = Math.max(1, Math.round(m / 5) * 5 || 1);
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r + ' min' : '');
  }
  function fmtK(k) { return k < 1 ? '~' + Math.round(k * 10) / 10 + ' km' : k < 10 ? '~' + (Math.round(k * 2) / 2) + ' km' : '~' + Math.round(k) + ' km'; }
  var MODE = { boat: 'en barco', car: 'en coche', rail: 'en tren', air: 'en avión' };

  function drawMap(cfg, day) {
    var W = 600, b = cfg.box, lon0 = b[0], lon1 = b[1], latT = b[2], latB = b[3];
    var kx = W / (lon1 - lon0), ky = kx * 1.147, H = Math.round((latT - latB) * ky);
    var s = kx / (111.32 * Math.cos(((latT + latB) / 2) * Math.PI / 180));
    var X = function (lo) { return (lo - lon0) * kx; }, Y = function (la) { return (latT - la) * ky; };
    var D = function (pts, close) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join('') + (close ? 'Z' : ''); };

    var fig = document.createElement('figure');
    var cap = document.createElement('figcaption'); cap.textContent = cfg.title; fig.appendChild(cap);
    var svg = S('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'msvg', role: 'img', 'aria-label': 'Mapa: ' + cfg.title }, fig);

    S('rect', { width: W, height: H, fill: 'var(--dune-a)', opacity: .42 }, svg);
    var cityMap = !!cfg.city;
    if (cityMap) S('path', { d: D(SEA.city, true), fill: 'var(--water)', opacity: .5 }, svg);
    if (s < 8 || cfg.sea) S('path', { d: D(REDSEA, true), fill: 'var(--water)', opacity: .5 }, svg);
    if (s < 8) {
      S('path', { d: D(SEA.reg, true), fill: 'var(--water)', opacity: .5 }, svg);
      S('path', { d: D(DELTA, true), fill: 'var(--papyrus)', opacity: .28 }, svg);
      S('path', { d: D(RES), fill: 'none', stroke: 'var(--water)', 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
      S('path', { d: D(DAM), fill: 'none', stroke: 'var(--water)', 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
    }
    if (!cityMap) {
      S('path', { d: D(NILE), fill: 'none', stroke: 'var(--papyrus)', 'stroke-width': Math.min(70, 4 * s), opacity: .3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      S('path', { d: D(NILE), fill: 'none', stroke: 'var(--water)', 'stroke-width': Math.max(4, Math.min(14, 0.45 * s)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    }

    LAKES.forEach(function (l) { S('path', { d: D(l, true), fill: 'var(--water)', opacity: .65 }, svg); });

    var vis = ROADS.filter(function (r) { return s >= (r.minS || 0) && s <= (r.maxS || 1e9); });
    var W3 = { hw: [9, 6], main: [7, 4.5], st: [5, 3] };
    ['st', 'main', 'hw'].forEach(function (t) {
      vis.filter(function (r) { return r.t === t; }).forEach(function (r) {
        S('path', { d: D(r.p), fill: 'none', stroke: 'var(--roadout)', 'stroke-width': W3[t][0], 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
        S('path', { d: D(r.p), fill: 'none', stroke: 'var(--roadin)', 'stroke-width': W3[t][1], 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      });
    });
    vis.filter(function (r) { return r.t === 'rail'; }).forEach(function (r) {
      S('path', { d: D(r.p), fill: 'none', stroke: 'var(--fg)', 'stroke-width': 3, opacity: .6 }, svg);
      S('path', { d: D(r.p), fill: 'none', stroke: 'var(--bg)', 'stroke-width': 3, 'stroke-dasharray': '4 8' }, svg);
    });
    function inside(x, y) { return x > 20 && x < W - 20 && y > 16 && y < H - 16; }
    function label(txt, lo, la, dx, dy, a, cls) {
      var x = X(lo) + (dx || 0), y = Y(la) + (dy || 0);
      if (!inside(x, y)) return;
      var t = S('text', { x: x, y: y, 'text-anchor': a || 'middle', 'class': cls }, svg); t.textContent = txt;
    }
    GEO.forEach(function (g) { if (s >= (g.minS || 0) && s <= (g.maxS || 1e9)) label(g.t, g.p[0], g.p[1], 0, 0, 'middle', 'geo'); });
    vis.forEach(function (r) { if (r.lbl && s >= (r.lblMin || 0)) label(r.n, r.lbl[0], r.lbl[1], r.lbl[2], r.lbl[3], r.lbl[4], 'rl'); });

    /* Ruta, tramos y numeración */
    var path = [], pins = [], order = [];
    cfg.route.forEach(function (it) {
      if (typeof it === 'string') {
        var q = P[it]; path.push([q.lon, q.lat]); pins.push([path.length - 1, it]);
        if (order.indexOf(it) < 0) order.push(it);
      } else path.push(it);
    });
    var rp = S('path', { d: D(path), fill: 'none', stroke: 'currentColor', 'stroke-width': cfg.mode === 'rail' ? 5 : 4, 'stroke-dasharray': cfg.mode === 'rail' ? 'none' : cfg.mode === 'air' ? '2 10' : '11 7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    if (cfg.mode === 'rail') {
      rp.setAttribute('opacity', '.85');
      S('path', { d: D(path), fill: 'none', stroke: 'var(--bg)', 'stroke-width': 2, 'stroke-dasharray': '3 9' }, svg);
    }
    var legs = [], total = 0, totalMin = 0;
    for (var k = 0; k < pins.length - 1; k++) {
      var i0 = pins[k][0], i1 = pins[k + 1][0], len = 0;
      for (var j = i0; j < i1; j++) len += hv(path[j], path[j + 1]);
      var f = cfg.mode === 'rail' ? 1.1 : cfg.mode === 'air' || cfg.mode === 'boat' ? 1 : (i1 - i0 > 1 ? 1.15 : 1.35);
      var km = len * f;
      var sp = cfg.mode === 'boat' ? 20 : cfg.mode === 'rail' ? 85 : cfg.mode === 'air' ? 500 : km < 8 ? 20 : km < 60 ? 38 : 75;
      var min = km / sp * 60; total += km; totalMin += min;
      legs.push({ a: order.indexOf(pins[k][1]) + 1, b: order.indexOf(pins[k + 1][1]) + 1, km: km, min: min });
      /* etiqueta de distancia en el punto medio */
      var half = len / 2, acc = 0, mp = path[i0];
      for (var m = i0; m < i1; m++) { var sg = hv(path[m], path[m + 1]); if (acc + sg >= half) { var u = sg ? (half - acc) / sg : 0; mp = [path[m][0] + (path[m + 1][0] - path[m][0]) * u, path[m][1] + (path[m + 1][1] - path[m][1]) * u]; break; } acc += sg; }
      if (km >= 1.5) label(fmtK(km), mp[0], mp[1], 0, -9, 'middle', 'leg');
    }

    /* Pines */
    var COL = { pyr: 'var(--terra)', mus: 'var(--lapis)', mon: 'var(--gold)', hotel: 'var(--nile)', hub: 'var(--fg)', party: 'var(--terra)', food: 'var(--papyrus)', sm: 'var(--muted-foreground)' };
    order.forEach(function (id, n) {
      var q = P[id], x = X(q.lon), y = Y(q.lat), c = COL[q.t] || 'var(--fg)', g = S('g', { 'class': 'pin', tabindex: 0, role: 'button', 'aria-label': 'Por qué ir: ' + q.full, 'data-place': id }, svg);
      var sh;
      if (q.t === 'pyr') sh = S('polygon', { points: x + ',' + (y - 15) + ' ' + (x + 15) + ',' + (y + 11) + ' ' + (x - 15) + ',' + (y + 11) }, g);
      else if (q.t === 'mus') sh = S('rect', { x: x - 12, y: y - 12, width: 24, height: 24, rx: 3 }, g);
      else if (q.t === 'mon') sh = S('polygon', { points: x + ',' + (y - 15) + ' ' + (x + 15) + ',' + y + ' ' + x + ',' + (y + 15) + ' ' + (x - 15) + ',' + y }, g);
      else sh = S('circle', { cx: x, cy: y, r: q.t === 'sm' ? 8 : 12 }, g);
      sh.setAttribute('fill', c); sh.setAttribute('stroke', 'var(--bg)'); sh.setAttribute('stroke-width', 2.5);
      var num = S('text', { x: x, y: y + (q.t === 'pyr' ? 8 : 5), 'class': 'num' }, g); num.textContent = n + 1;
      var lb = (cfg.lab && cfg.lab[id]) || [18, 5, 'start'];
      var tx = x + lb[0], anchor = lb[2], w = q.l.length * 8.6;
      if (anchor === 'start' && tx + w > W - 4) { anchor = 'end'; tx = x - Math.abs(lb[0]); }
      else if (anchor === 'end' && tx - w < 4) { anchor = 'start'; tx = x + Math.abs(lb[0]); }
      var t = S('text', { x: tx, y: y + lb[1], 'text-anchor': anchor }, g); t.textContent = q.l;
    });

    /* Escala y norte */
    var nice = [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200], kmS = 5;
    for (var z = 0; z < nice.length; z++) if (nice[z] * s >= 70 && nice[z] * s <= 220) { kmS = nice[z]; break; }
    var bl = kmS * s, bx = W - 16 - bl, by = H - 14;
    S('path', { d: 'M' + bx + ' ' + (by - 6) + 'V' + by + 'H' + (bx + bl) + 'V' + (by - 6), fill: 'none', stroke: 'var(--fg)', 'stroke-width': 2 }, svg);
    var st = S('text', { x: bx + bl / 2, y: by - 9, 'text-anchor': 'middle', 'class': 'rl' }, svg); st.textContent = kmS + ' km';
    S('path', { d: 'M' + (W - 24) + ' 40V14M' + (W - 24) + ' 14l-6 10M' + (W - 24) + ' 14l6 10', fill: 'none', stroke: 'var(--fg)', 'stroke-width': 2 }, svg);
    var nt = S('text', { x: W - 24, y: 58, 'text-anchor': 'middle', 'class': 'rl' }, svg); nt.textContent = 'N';

    /* Leyenda */
    var leg = document.createElement('div'); leg.className = 'mleg';
    var ro = 'stroke="var(--roadout)"', ri = 'stroke="var(--roadin)"', sw = function (inner) { return '<svg viewBox="0 0 30 16" aria-hidden="true">' + inner + '</svg>'; };
    var roadSw = function (w1, w2) { return sw('<path d="M1 8H29" ' + ro + ' stroke-width="' + w1 + '" stroke-linecap="round"/><path d="M1 8H29" ' + ri + ' stroke-width="' + w2 + '" stroke-linecap="round"/>'); };
    var sym = '<div><h4>Leyenda</h4><ul class="sw">' +
      '<li>' + sw('<path d="M1 8H29" stroke="currentColor" stroke-width="4" stroke-dasharray="8 5"/>') + 'Ruta del día</li>' +
      '<li>' + roadSw(9, 6) + 'Autopista / ronda</li>' +
      '<li>' + roadSw(7, 4.5) + 'Vía principal</li>' +
      '<li>' + roadSw(5, 3) + 'Calle histórica</li>' +
      '<li>' + sw('<path d="M1 8H29" stroke="var(--papyrus)" stroke-width="12" opacity=".4"/><path d="M1 8H29" stroke="var(--water)" stroke-width="4"/>') + 'Nilo y valle fértil</li>' +
      '<li>' + sw('<polygon points="15,1 24,14 6,14" fill="var(--terra)"/>') + 'Pirámides y yacimientos</li>' +
      '<li>' + sw('<rect x="8" y="2" width="14" height="12" rx="2" fill="var(--lapis)"/>') + 'Museos y bibliotecas</li>' +
      '<li>' + sw('<polygon points="15,0 23,8 15,16 7,8" fill="var(--gold)"/>') + 'Mezquitas, iglesias y fuertes</li>' +
      '<li>' + sw('<circle cx="15" cy="8" r="6" fill="var(--nile)"/>') + 'Hotel, aeropuerto y otras paradas</li></ul></div>';
    var rows = legs.map(function (l) {
      return '<tr><td><span class="nb">' + l.a + '</span>→<span class="nb">' + l.b + '</span> ' + P[order[l.a - 1]].l + ' → ' + P[order[l.b - 1]].l + '</td><td>' + fmtK(l.km) + '</td><td>' + fmtT(l.min) + '</td></tr>';
    }).join('');
    var names = order.map(function (id, n) { return '<span class="nb">' + (n + 1) + '</span> ' + P[id].full; }).join(' · ');
    var dist = '<div><h4>Distancias (' + MODE[cfg.mode] + ')</h4><table class="dist"><tbody>' + rows + '<tr class="tot"><td>Total</td><td>' + fmtK(total) + '</td><td>' + fmtT(totalMin) + '</td></tr></tbody></table></div>';
    leg.innerHTML = dist + '<details class="symleg"><summary>Leyenda de símbolos y calles</summary>' + sym + '</details><p class="mnote">' + names + (cfg.mode === 'air' ? '. Distancia en línea recta; el tiempo es solo de vuelo.' : cfg.mode === 'boat' ? '. Distancias en línea recta; el tiempo es solo de navegación.' : cfg.mode === 'rail' ? '. Distancias y tiempos de tren aproximados.' : '. Distancias por carretera aproximadas; el tiempo supone tráfico normal.') + (cfg.note ? ' ' + cfg.note : '') + '</p>';
    fig.appendChild(leg);

    var box = document.createElement('div'); box.className = 'mapbox'; box.appendChild(fig);
    day.insertBefore(box, day.querySelector('.events'));
  }

  /* ---------- Montaje de cada día ---------- */
  var rows = [];
  document.querySelectorAll('.day').forEach(function (day) {
    (MAPS[day.id] || []).forEach(function (m) { try { drawMap(m, day); } catch (e) { if (window.console) console.error(e); } });

    var t = { act: 0, trans: 0, food: 0, lodge: 0 };
    var costs = COST[day.id] || [];
    day.querySelectorAll('.ev').forEach(function (ev, i) {
      var spec = costs[i];
      if (!spec) return;
      var box = document.createElement('div'); box.className = 'chips';
      spec.split(',').forEach(function (sp) {
        var p = sp.split(':'), chip = document.createElement('span');
        if (p[0] === 'note') { chip.className = 'chip note'; chip.textContent = p[1]; }
        else { t[p[0]] += +p[1]; chip.className = 'chip ' + p[0]; chip.textContent = LBL[p[0]] + ' ~' + eur(p[1]); }
        box.appendChild(chip);
      });
      ev.children[1].appendChild(box);
    });
    var ep = EVP[day.id] || [];
    day.querySelectorAll('.ev').forEach(function (ev, i) {
      var id = ep[i], pl = id && PLACE[id];
      if (!pl) return;
      ev.dataset.place = id;
      var body = ev.children[1], row = document.createElement('div');
      row.className = 'whyrow';
      row.innerHTML = '<button type="button" class="why" aria-label="Por qué ir: ' + P[id].full + '">¿Por qué ir?</button>';
      body.appendChild(row);
      if (pl.img) {
        var im = document.createElement('img');
        im.className = 'evimg'; im.src = 'assets/img/' + pl.img + '.jpg'; im.alt = P[id].full;
        im.width = 96; im.height = 72; im.loading = 'lazy'; im.decoding = 'async';
        ev.appendChild(im);
      }
    });

    var ex = EXTRA[day.id] || {};
    t.food += ex.food || 0; t.trans += ex.trans || 0;
    var lg = LODGE[day.id];
    if (lg) t.lodge = lg.room / 2;
    var total = t.act + t.trans + t.food + t.lodge;
    var sum = document.createElement('li'); sum.className = 'sum';
    sum.innerHTML = KEYS.map(function (k) {
      return '<div><small>' + LBL[k] + '</small><b>' + (k === 'lodge' && !lg ? 'Sin noche' : '~' + eur(t[k])) + '</b></div>';
    }).join('') + '<div class="tot"><small>Total día</small><b>~' + eur(total) + '</b></div>' +
      (ex.n ? '<p>Incluye ' + eur((ex.food || 0) + (ex.trans || 0)) + ' en ' + ex.n + ' que no figuran arriba.</p>' : '') +
      (lg ? '<p>Alojamiento: habitación doble a ~' + eur(lg.room) + ' la noche (' + lg.n + '), repartida entre dos.</p>' : '<p>Sin alojamiento: el vuelo sale por la noche.</p>');
    day.querySelector('.events').appendChild(sum);
    rows.push({ name: NAMES[day.id], plan: day.dataset.plan, t: t, total: total });

    var head = day.querySelector('.date'), dt = document.createElement('span');
    dt.className = 'daytotal'; dt.innerHTML = 'Día: <b>~' + eur(total) + '</b> por persona';
    head.appendChild(dt);

    var o = OPTS[day.id];
    if (o) {
      var wrap = document.createElement('div'); wrap.className = 'opts';
      var tabs = document.createElement('div'); tabs.className = 'tabs'; tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', 'Opciones del día');
      wrap.appendChild(tabs);
      var panels = [], btns = [];
      [['trans', 'Cómo moverse', o.trans], ['tick', 'Entradas', o.tick], ['food', 'Dónde comer', o.food], ['sleep', 'Dónde dormir', o.sleep]].forEach(function (g, gi) {
        if (!g[2]) return;
        var key = day.id + '-' + g[0];
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'tab ' + g[0]; b.id = 'tab-' + key; b.textContent = g[1];
        b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'panel-' + key);
        tabs.appendChild(b); btns.push(b);
        var d = document.createElement('div'); d.className = 'opt ' + g[0]; d.id = 'panel-' + key;
        d.setAttribute('role', 'tabpanel'); d.setAttribute('aria-labelledby', b.id);
        d.innerHTML = '<ul>' + g[2].map(function (it) {
          return '<li><b>' + it[0] + '</b>' + (it[1] ? '<span class="pr">' + it[1] + '</span>' : '') + '<span class="t">' + it[2] + '</span></li>';
        }).join('') + '</ul>';
        wrap.appendChild(d); panels.push(d);
      });
      var show = function (i, focus) {
        btns.forEach(function (b, k) {
          b.setAttribute('aria-selected', k === i ? 'true' : 'false');
          b.tabIndex = k === i ? 0 : -1;
          panels[k].hidden = k !== i;
        });
        if (focus) btns[i].focus();
      };
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () { show(i); });
        b.addEventListener('keydown', function (e) {
          var n = btns.length, k = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
          if (k > -1) { e.preventDefault(); show(k, true); }
        });
      });
      show(0);
      day.appendChild(wrap);
    }
    var link = document.createElement('a');
    link.className = 'nextday';
    day.appendChild(link);
  });

  /* ---------- Ficha emergente de cada lugar ---------- */
  (function () {
    var pop = document.createElement('div');
    pop.className = 'pop'; pop.id = 'pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-live', 'polite'); pop.hidden = true;
    document.body.appendChild(pop);
    var current = null, pinned = false;
    var hide = function () { pop.hidden = true; pop.classList.remove('pinned'); current = null; pinned = false; };
    var place = function (t) {
      var r = t.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
      var left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
      var top = r.top - h - 10;
      if (top < 8) top = Math.min(window.innerHeight - h - 8, r.bottom + 10);
      pop.style.left = left + 'px'; pop.style.top = Math.max(8, top) + 'px';
    };
    var show = function (t, pin) {
      var id = t.getAttribute('data-place'), pl = PLACE[id], q = P[id];
      if (!pl || !q) return;
      var ph = pl.img && PH[pl.img];
      pop.innerHTML = (pl.img ? '<img src="assets/img/' + pl.img + '.jpg" alt="' + q.full.replace(/"/g, '&quot;') + '" width="320" height="200">' : '') +
        '<div class="pb"><button type="button" class="pclose" aria-label="Cerrar">×</button><h5>' + q.full + '</h5><p>' + pl.why + '</p>' +
        (ph ? '<small>Foto: ' + ph.by + ' · ' + ph.lic + ' (Wikimedia Commons)</small>' : '') + '</div>';
      current = t; pinned = !!pin;
      pop.classList.toggle('pinned', pinned);
      pop.hidden = false;
      place(t);
    };
    document.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse' || pinned) return;
      var t = e.target.closest && e.target.closest('[data-place]');
      if (t && t !== current) show(t, false);
    });
    document.addEventListener('pointerout', function (e) {
      if (e.pointerType !== 'mouse' || pinned) return;
      var t = e.target.closest && e.target.closest('[data-place]');
      if (t && !(e.relatedTarget && t.contains(e.relatedTarget))) hide();
    });
    document.addEventListener('focusin', function (e) {
      if (pinned) return;
      var t = e.target.closest && e.target.closest('[data-place]');
      if (t) show(t, false);
    });
    document.addEventListener('focusout', function (e) {
      if (pinned) return;
      var t = e.target.closest && e.target.closest('[data-place]');
      if (t && !(e.relatedTarget && t.contains(e.relatedTarget))) hide();
    });
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.pclose')) { hide(); return; }
      if (e.target.closest && e.target.closest('#pop')) return;
      var t = e.target.closest && e.target.closest('[data-place]');
      if (t) { if (pinned && current === t) hide(); else show(t, true); }
      else hide();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { hide(); return; }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('pin')) {
        e.preventDefault(); if (pinned && current === e.target) hide(); else show(e.target, true);
      }
    });
    window.addEventListener('scroll', function () { if (!pop.hidden && current) { if (pinned) place(current); else hide(); } }, { passive: true });
    window.addEventListener('resize', function () { if (!pop.hidden && current) place(current); });
  })();

  /* ---------- Navegación: día activo y progreso ---------- */
  (function () {
    var list = document.getElementById('navList'), prog = document.getElementById('navProg');
    var links = {}, els = Array.prototype.slice.call(document.querySelectorAll('.day, #presupuesto, #notas'));
    list.querySelectorAll('a').forEach(function (a) { links[a.dataset.date || a.getAttribute('href').slice(1)] = a; });
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var setActive = function (id) {
      Object.keys(links).forEach(function (k) { if (k === id) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current'); });
      var a = links[id];
      if (a) list.scrollTo({ left: a.offsetLeft - (list.clientWidth - a.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.dataset.date || e.target.id); });
      }, { rootMargin: '-25% 0px -65% 0px' });
      els.forEach(function (el) { io.observe(el); });
    }
    var tick = false;
    var upd = function () {
      tick = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.width = (h > 0 ? Math.min(100, Math.max(0, window.scrollY / h * 100)) : 0) + '%';
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  })();

  /* ---------- Modo nocturno ---------- */
  (function () {
    var root = document.documentElement, btn = document.getElementById('themeBtn');
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var isDark = function () { var t = root.getAttribute('data-theme'); return t ? t === 'dark' : !!(mq && mq.matches); };
    var sync = function () {
      var label = isDark() ? 'Cambiar a modo diurno' : 'Cambiar a modo nocturno';
      btn.setAttribute('aria-label', label); btn.setAttribute('title', label);
    };
    btn.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      sync();
    });
    if (mq && mq.addEventListener) mq.addEventListener('change', sync);
    sync();
  })();

  /* ---------- Presupuesto ---------- */
  var budget = function (plan) {
    var mine = rows.filter(function (r) { return !r.plan || r.plan === plan; });
    var grand = { act: 0, trans: 0, food: 0, lodge: 0 };
    mine.forEach(function (r) { KEYS.forEach(function (k) { grand[k] += r.t[k]; }); });
    var gt = grand.act + grand.trans + grand.food + grand.lodge;
    return { rows: mine, grand: grand, gt: gt, all: gt + FLIGHT };
  };
  var mini = function (t, tot) {
    return '<div class="mini" aria-hidden="true">' + KEYS.map(function (k) {
      return t[k] ? '<span class="' + k + '" style="width:' + (t[k] / tot * 100) + '%"></span>' : '';
    }).join('') + '</div>';
  };
  var renderBudget = function (plan) {
    var b = budget(plan), grand = b.grand, gt = b.gt, all = b.all, days = b.rows.length;
    var tiles = [
      ['main', 'Total con vuelos', eur(all), 'por persona, opción ' + plan.toUpperCase()],
      ['', 'Para dos personas', eur(all * 2), 'vuelos incluidos'],
      ['', 'En destino', eur(gt), 'sin el vuelo desde Madrid'],
      ['', 'Media diaria en destino', eur(Math.round(gt / days)), days + ' días']
    ];
    document.getElementById('budgetTiles').innerHTML = tiles.map(function (t) {
      return '<div class="tile ' + t[0] + '"><small>' + t[1] + '</small><b>' + t[2] + '</b><span>' + t[3] + '</span></div>';
    }).join('');

    var CAT = [['act', 'Entradas', grand.act], ['trans', 'Transporte', grand.trans], ['food', 'Comida', grand.food], ['lodge', 'Alojamiento', grand.lodge], ['flight', 'Vuelos desde Madrid', FLIGHT]];
    var bar = document.getElementById('budgetBar'), leg = document.getElementById('budgetLeg');
    bar.textContent = ''; leg.textContent = '';
    CAT.forEach(function (c) {
      var pct = c[2] / all * 100, sp = document.createElement('span');
      sp.className = c[0]; sp.style.width = pct + '%'; sp.title = c[1] + ': ' + eur(c[2]);
      bar.appendChild(sp);
      var li = document.createElement('li');
      li.className = c[0];
      li.innerHTML = '<i></i>' + c[1] + '<b>' + eur(c[2]) + '</b><span>' + Math.round(pct) + '%</span>';
      leg.appendChild(li);
    });

    document.getElementById('budgetRows').innerHTML = b.rows.map(function (r) {
      return '<tr><th scope="row">' + r.name + '</th><td>' + eur(r.t.act) + '</td><td>' + eur(r.t.trans) + '</td><td>' + eur(r.t.food) + '</td><td>' + (r.t.lodge ? eur(r.t.lodge) : '<span class="dim0">Sin noche</span>') + '</td><td>' + mini(r.t, r.total) + '</td><td><b>' + eur(r.total) + '</b></td></tr>';
    }).join('');
    document.getElementById('budgetFoot').innerHTML =
      '<tr class="sub"><th scope="row">Total en destino</th><td>' + eur(grand.act) + '</td><td>' + eur(grand.trans) + '</td><td>' + eur(grand.food) + '</td><td>' + eur(grand.lodge) + '</td><td>' + mini(grand, gt) + '</td><td>~' + eur(gt) + '</td></tr>' +
      '<tr class="fl"><th scope="row">Vuelos</th><td colspan="5">Madrid ⇄ El Cairo, ida y vuelta</td><td>' + eur(FLIGHT) + '</td></tr>' +
      '<tr class="grand"><th scope="row" colspan="6">Total con vuelos</th><td>~' + eur(all) + '</td></tr>';
  };

  /* ---------- Inicio: cuenta atrás, reservas y estado ---------- */
  var DEPART = new Date(2027, 2, 25);
  (function () {
    var el = document.getElementById('countdown');
    if (!el) return;
    var n = Math.ceil((DEPART - new Date()) / 864e5);
    el.textContent = n > 1 ? 'Faltan ' + n + ' días para volar. ' : n === 1 ? 'Mañana voláis. ' : n === 0 ? 'Hoy empieza el viaje. ' : '';
  })();
  var RESV_KEY = 'reservas', resvDone = {};
  try { resvDone = JSON.parse(localStorage.getItem(RESV_KEY) || '{}') || {}; } catch (e) { resvDone = {}; }
  var syncResv = function () {
    document.querySelectorAll('.resv input[data-r]').forEach(function (cb) {
      var mark = resvDone[cb.dataset.r];
      cb.checked = mark === undefined ? cb.defaultChecked : !!mark;
      var tag = cb.parentNode.querySelector('.tag');
      tag.textContent = cb.checked ? 'Reservado' : 'Sin reservar';
    });
  };
  var renderEstado = function (plan) {
    syncResv();
    var items = Array.prototype.slice.call(document.querySelectorAll('.resv[data-plan="' + plan + '"] li'));
    var pending = items.filter(function (li) { return !li.querySelector('input').checked; });
    var next = pending[0];
    document.getElementById('stNext').textContent = next ? next.dataset.next : 'Todo reservado';
    document.getElementById('stNextWhen').textContent = next ? next.dataset.when : 'Ya solo queda disfrutar del viaje.';
    document.getElementById('stNextBtn').hidden = !next;
    document.getElementById('stCount').innerHTML = pending.length + '<span class="of"> de ' + items.length + '</span>';
    document.getElementById('stCountTxt').textContent = pending.length === items.length ? 'Marcad cada reserva cuando esté hecha.' : pending.length ? 'Reservadas: ' + (items.length - pending.length) + '.' : 'Todas hechas.';
    var b = budget(plan);
    document.getElementById('stCost').textContent = '~' + eur(b.all);
    document.getElementById('stCostTxt').textContent = 'Por persona, opción ' + plan.toUpperCase() + ', con vuelos. Para dos: ~' + eur(b.all * 2) + '.';
  };
  document.addEventListener('change', function (e) {
    var cb = e.target;
    if (!cb.matches || !cb.matches('.resv input[data-r]')) return;
    resvDone[cb.dataset.r] = cb.checked;
    try { localStorage.setItem(RESV_KEY, JSON.stringify(resvDone)); } catch (err) {}
    renderEstado(document.querySelector('[data-pick][aria-pressed="true"]').dataset.pick);
  });
  /* Barra superior e inferior: marcar la sección visible */
  (function () {
    var links = document.querySelectorAll('.toplinks a, .tabbar a');
    var secs = [['top', '#top'], ['itinerario', '#itinerario'], ['presupuesto', '#presupuesto'], ['notas', '#notas']];
    var mark = function () {
      var y = window.scrollY + window.innerHeight * 0.35, cur = '#top';
      secs.forEach(function (s) { var el = document.getElementById(s[0]); if (el && el.getBoundingClientRect().top + window.scrollY <= y) cur = s[1]; });
      links.forEach(function (a) { if (a.getAttribute('href') === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    window.addEventListener('scroll', mark, { passive: true });
    mark();
  })();

  /* ---------- Opción A / B ---------- */
  var setPlan = function (plan) {
    var current = document.querySelector('#navList a[aria-current="true"]');
    document.querySelectorAll('[data-plan]').forEach(function (el) { el.hidden = el.dataset.plan !== plan; });
    document.querySelectorAll('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pick === plan ? 'true' : 'false'); });
    document.querySelectorAll('.compare tbody tr').forEach(function (tr) {
      tr.querySelectorAll('td').forEach(function (td, i) { td.classList.toggle('on', 'ab'[i] === plan); });
    });
    var shown = Array.prototype.filter.call(document.querySelectorAll('.day'), function (d) { return !d.hidden; });
    shown.forEach(function (day, i) {
      var nx = shown[i + 1], link = day.querySelector('.nextday');
      link.href = nx ? '#' + nx.id : '#presupuesto';
      link.innerHTML = '<span>' + (nx ? 'Siguiente día: ' + NAMES[nx.id] : 'Ver el presupuesto') + '</span><span aria-hidden="true">↓</span>';
      var a = document.querySelector('#navList a[data-date="' + day.dataset.date + '"]');
      a.href = '#' + day.id; a.style.setProperty('--z', 'var(--' + day.dataset.z + ')');
    });
    var mk = document.querySelectorAll('#navList em.mk');
    if (mk.length) { var globo = mk[mk.length - 1]; document.querySelector('#navList a[data-date="' + (plan === 'a' ? 29 : 30) + '"]').appendChild(globo); }
    renderBudget(plan);
    renderEstado(plan);
    return current;
  };
  document.querySelectorAll('[data-total]').forEach(function (el) { el.textContent = '~' + eur(budget(el.dataset.total).all); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pick]');
    if (!b) return;
    var fromNav = !!b.closest('.nav, .topbar');
    var current = setPlan(b.dataset.pick);
    try { localStorage.setItem('plan2', b.dataset.pick); } catch (err) {}
    /* Desde la barra, seguir en la misma fecha */
    if (fromNav && current && current.dataset.date) document.querySelector(current.getAttribute('href')).scrollIntoView();
  });
  var saved = 'a';
  try { if (localStorage.getItem('plan2') === 'b') saved = 'b'; } catch (e) {}
  /* Un enlace a un día concreto (#dom28a) abre su opción */
  var linked = document.getElementById(location.hash.slice(1));
  setPlan(linked && linked.dataset.plan || saved);
  if (linked) {
    var jump = function () { linked.scrollIntoView({ behavior: 'auto' }); };
    jump();
    window.addEventListener('load', jump);
  }
})();
