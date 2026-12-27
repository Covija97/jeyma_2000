'use strict';
const party={
  "when": 1798830000000,
  "secret": "Si has llegado hasta aquí ya sabes que.\nSomos el mejor grupos de España 🇪🇸 💜🤍",
  "jokes": [
    "Se ha perdido un piqueta. Última conexión en la tienda de campaña.",
    "Error 404. No se encuentra a quien le toca fregar la olla.",
    "Eliminando «cinco minutitos más»… Queda media hora.",
    "Brújula.exe ha dejado de responder. La patrulla que iba en cabeza ha vuelto a la salida."
  ],
  "art": {},
  "avatar": "",
  "welcome": "",
  "media": [
    {
      "name": "IMG_3719.webp",
      "caption": "Divinas de la muerte",
      "album": true,
      "src": "album/foto-01.webp",
      "type": "image/webp",
      "bytes": 404668
    },
    {
      "name": "IMG_3711.webp",
      "caption": "Rafael jajajajaj",
      "album": true,
      "src": "album/foto-02.webp",
      "type": "image/webp",
      "bytes": 311828
    },
    {
      "name": "IMG_20260708_174336.webp",
      "caption": "zzzzZZZzzzz",
      "album": true,
      "src": "album/foto-03.webp",
      "type": "image/webp",
      "bytes": 208992
    },
    {
      "name": "IMG_20260712_203431.webp",
      "caption": "Postmortem",
      "album": true,
      "src": "album/foto-04.webp",
      "type": "image/webp",
      "bytes": 185132
    },
    {
      "name": "IMG_20260710_172247.webp",
      "caption": "Parecen tan buenos cuando duermen",
      "album": true,
      "src": "album/foto-05.webp",
      "type": "image/webp",
      "bytes": 304182
    }
  ],
  "idle": 60
};
const cardIds=[
  "p8",
  "p15",
  "p16",
  "p18",
  "p19",
  "p21",
  "p23",
  "p28",
  "u57e654715f44207e7b824362",
  "u0ef085befde658235dc2d9f9",
  "u711708d57a3d6e1bc6a8fb7c",
  "u2b36a7bddee375077005cf27",
  "ubbe1a53589a90e8120d79d73",
  "ued1ea184545db00f0d06af1a",
  "ubfb8ca7a04a09affc1ae3264",
  "u7e9826503539619a9fb57062",
  "u55e9370ad9909a449b529cd3",
  "u67e41dd83144d601aa2b33e8",
  "u76ae3d60fa2ecd14c5c5a54c",
  "uc7b4fe4143fa513659243c15",
  "demo"
];
const people=[
  [
    "Chiquito de la Calzada",
    "Fistro pecadorrrrr",
    "",
    "",
    ""
  ],
  [
    "Isabel Pantoja",
    "Dientes, dientes, que es lo que les jode",
    "",
    "",
    ""
  ],
  [
    "Rodolfo Chikilicuatre",
    "El chiki chiki mola mogollon",
    "",
    "",
    ""
  ],
  [
    "Karlos Arguiñano",
    "Lo que le da el sabor al conejo, el romero y el tomillo",
    "",
    "",
    ""
  ],
  [
    "Alaska",
    "A quien le importa",
    "",
    "",
    ""
  ],
  [
    "María Isabel",
    "Antes muerta que sencilla",
    "",
    "",
    ""
  ],
  [
    "Rosa de España",
    "Europe's Living a Celebration",
    "",
    "",
    ""
  ],
  [
    "El Neng de Castefa",
    "«¿Qué pasa, neng?»",
    "",
    "",
    ""
  ],
  [
    "Amy Winehouse",
    "Nunca faltará vino en su casa",
    "",
    "personajes/retrato-09.jpg",
    ""
  ],
  [
    "Ángeles Muñoz (Camela)",
    "Cuando zarpa el amor",
    "",
    "personajes/retrato-10.jpg",
    ""
  ],
  [
    "Dionisio Martín (Camela)",
    "¡Harta!",
    "",
    "personajes/retrato-11.jpg",
    ""
  ],
  [
    "María Figueroa",
    "Yo me llamo Maria",
    "",
    "personajes/retrato-12.jpg",
    ""
  ],
  [
    "Mario Vaquerizo",
    "Soy Mario Vaquerizo, vaquerizooo",
    "",
    "personajes/retrato-13.jpg",
    ""
  ],
  [
    "Melody",
    "Y como los gorilas, uh uh uh uh",
    "",
    "personajes/retrato-14.jpg",
    ""
  ],
  [
    "Pitbull",
    "Dale",
    "",
    "personajes/retrato-15.jpg",
    ""
  ],
  [
    "Shakira",
    "Perdón que te sal-pique",
    "",
    "personajes/retrato-16.jpg",
    ""
  ],
  [
    "Torrente",
    "¿Nos hacemos unas natillas?",
    "",
    "personajes/retrato-17.jpg",
    ""
  ],
  [
    "El Sevilla (Mojinos)",
    "Que weno questoy",
    "",
    "personajes/retrato-18.jpg",
    ""
  ],
  [
    "Personaje 8",
    "",
    "",
    "",
    ""
  ],
  [
    "Personaje 10",
    "",
    "",
    "",
    ""
  ],
  [
    "Smiley del Messenger",
    "Modo de prueba",
    "¡Todo listo! Cuando llegue la fiesta, introduce el código de tu invitación para descubrir tu personaje.",
    "",
    ""
  ]
];
const invitationSalt=[
  201,
  80,
  218,
  81,
  37,
  150,
  172,
  200,
  211,
  199,
  24,
  178,
  152,
  140,
  82,
  107
];
const invitations=[
  "f41713072e926cf55f7ac9a2f0260d619b2e371f33f31f847b0f5aafdf44d2ef",
  "0849d40999d6ecd8855888ee59b0cfe43ba98ec0b26b8a7a2bf7bbde707d3c82",
  "d4d18e6530898d827974e96a0f5eeec6465cacc947b30c92e847b1b78c170521",
  "9068f4c2a45717fa676fcefd01adbcf99909a672cbfe9db98c3f18f6c135ed80",
  "19818dfd3674e77f7b3d87ad33be151744777722cbcab2cbd44bb1ea90cdadce",
  "81f3f9a044c832f7b2de89e76914fe698518fe2baf54777d4b7236e53f765579",
  "b93f8587fc082fad9588820304ad4a3ec28fca9d76267dec00fe0ab6ddb1d521",
  "5fd2cf289be806048cac36519eb689234581a71e1928874a7c64fb41ada9488f",
  "41d7c6d8d9bebd6c21e819a859f98973cb1f8e26caf73c5938cc1f8130380d62",
  "ca66243b9f25dc12c3ef5565999257a639039bbc93fac2f7aa7ffb8a232ec83d",
  "20f54d3921a920bfeecdd41143dafbe909f89b3c52695d4a4227f26e4370dfb3",
  "b9247e111b1cef256f9efa0bbbbd3481ff4f472032a7e5743bd74d04b5d0cef4",
  "71843676f01b408570b2b88678f6d38bc345c193d6f2ef8ee3bbd4f7b0522392",
  "182311459673d3b5492c5f51ed7f2d64041d4a19f5f8f89a5c63ce5de2ba7757",
  "78a02c76358800af2b4d38b6844698f5feb90d57af65b94d15ec02b5356661f4",
  "62b8e3bf09bf1008512d3948f779635bc92beaf34357e37d6eeda0534aec154a",
  "bf7cf1bd822a0f03df8d98c826fa3373f548cd293767cce40e7234da16f297b0",
  "b6a9ef8cf0228136199dab28d04cd2e6d011800b566043e2dfc78972f0f547c3",
  "12eea659fb8b9c9855542ffb8ca8e9b627aa75ee57f8ca6a53474a9d89622050",
  "e718fefa8e36bc5157b24c5abf4bce3ea6e74bc9dd52d2b202fb2b3c46640f4f",
  "89d42cd031d23915ba45c3a6cc0735adc3212e3450c5900c1133b5239ddf6031"
];
