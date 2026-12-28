'use strict';
const party={
  "when": 1798830000000,
  "secret": "💜🤍Si has llegado hasta aquí, ya que💜🤍\n💜🤍Somos el mejor grupo de España 🇪🇸💜🤍",
  "jokes": [
    "Se ha perdido una piqueta. Última conexión en la tienda de campaña.",
    "Error 404. No se encuentra a quien le toca fregar la olla.",
    "Eliminando «cinco minutitos más»… Queda media hora.",
    "Brújula.exe ha dejado de responder. La patrulla que iba en cabeza ha vuelto a la salida."
  ],
  "art": {},
  "avatar": "",
  "welcome": "",
  "media": [
    {
      "name": "foto-01.webp",
      "caption": "Divinas de la muerte",
      "album": true,
      "src": "album/foto-01.webp",
      "type": "image/webp",
      "bytes": 398542
    },
    {
      "name": "foto-02.webp",
      "caption": "Todos junticos",
      "album": true,
      "src": "album/foto-02.webp",
      "type": "image/webp",
      "bytes": 305806
    },
    {
      "name": "foto-03.webp",
      "caption": "zzZZzz",
      "album": true,
      "src": "album/foto-03.webp",
      "type": "image/webp",
      "bytes": 191804
    },
    {
      "name": "foto-04.webp",
      "caption": "Post-campa",
      "album": true,
      "src": "album/foto-04.webp",
      "type": "image/webp",
      "bytes": 178154
    },
    {
      "name": "foto-05.webp",
      "caption": "Parecen tan buenos cuando duermen",
      "album": true,
      "src": "album/foto-05.webp",
      "type": "image/webp",
      "bytes": 296176
    }
  ],
  "idle": 60
};
const cardIds=[
  "uc2034dc21e98913244706e40",
  "u892c33f2e51e0cbf9353544b",
  "u0cb3b6d7e66f3115e15850fe",
  "ua1c8ffd94d89d4df9af89b31",
  "u75b2db8a32ffdc1bc32ce72d",
  "u55572e0cd523f1e4afa0d159",
  "u23ec445f6a44799444444605",
  "u6319fb206498920cd0a44906",
  "ubed2b570adeb6d5a6fb79ff9",
  "u140e629a1b9e8c39fa9a3b2f",
  "ubd35c005fb9dd10d301112a5",
  "uf6ed34585938e55d086da611",
  "ud836134712be9145e8f71647",
  "u3d42f9dcc42e89867d94e92a",
  "u8df857a5c947a6ddbea9a49a",
  "u3490e5264e4138b922162d29",
  "u73781e7d300992a250923e53",
  "u4e7069b16e8b0dab3671075c",
  "u87488cd5c7662ad8b3d529f7",
  "demo"
];
const people=[
  [
    "Pitbull",
    "«¡Dale! De Miami al Jeyma.»",
    "",
    "personajes/retrato-01.jpg",
    ""
  ],
  [
    "Amy Winehouse",
    "«Más volumen en el pelo que en los altavoces.»",
    "",
    "personajes/retrato-02.jpg",
    ""
  ],
  [
    "Shakira",
    "«Que mal que te sal-pique»",
    "",
    "personajes/retrato-03.jpg",
    ""
  ],
  [
    "Mario Vaquerizo",
    "«¡Ay, qué fantasía, cariño!»",
    "",
    "personajes/retrato-04.jpg",
    ""
  ],
  [
    "El Sevilla (Mojinos)",
    "«Mucho pelo, mucho rock y poca vergüenza.»",
    "",
    "personajes/retrato-05.jpg",
    ""
  ],
  [
    "María Figueroa",
    "«Pequeña, pero con dos pompones.»",
    "",
    "personajes/retrato-06.jpg",
    ""
  ],
  [
    "Melody",
    "«Y como los gorilas, uh uh uh.»",
    "",
    "personajes/retrato-07.jpg",
    ""
  ],
  [
    "Torrente",
    "«Nos hacemos unas natillas.»",
    "",
    "personajes/retrato-08.jpg",
    ""
  ],
  [
    "Ángeles Muñoz (Camela)",
    "«Tecno-rumba, amor y lágrimas de gasolinera.»",
    "",
    "personajes/retrato-09.jpg",
    ""
  ],
  [
    "Haze",
    "«Del barrio a tu MP3.»",
    "",
    "personajes/retrato-10.jpg",
    ""
  ],
  [
    "Dionisio Martín (Camela)",
    "«Tu corazón no tiene cobertura, pero mi Casio sí.»",
    "",
    "personajes/retrato-11.jpg",
    ""
  ],
  [
    "Alaska",
    "«A quien le importa.»",
    "",
    "personajes/retrato-12.jpg",
    ""
  ],
  [
    "Belén Esteban",
    "«¡Andreíta, cómete el pollo!»",
    "",
    "personajes/retrato-13.jpg",
    ""
  ],
  [
    "Jesulín de Ubrique",
    "Toda, toda, toda, te necesito toda»",
    "",
    "personajes/retrato-14.jpg",
    ""
  ],
  [
    "Isabel Pantoja",
    "«La tonadillera del momento»",
    "",
    "personajes/retrato-15.jpg",
    ""
  ],
  [
    "Rodolfo Chikilicuatre",
    "«Baila el Chiki-chiki.»",
    "",
    "personajes/retrato-16.jpg",
    ""
  ],
  [
    "Rosa de España",
    "«La voz de toda una generación»",
    "",
    "personajes/retrato-17.jpg",
    ""
  ],
  [
    "María Isabel",
    "«Antes muerta que sin silla»",
    "",
    "personajes/retrato-18.jpg",
    ""
  ],
  [
    "El Neng de Castefa",
    "«¿Qué pasa, neng?»",
    "",
    "personajes/retrato-19.jpg",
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
  "493072a50081562de7c98ea048e83daeea21963ccaa3045eaac9f7b621ac9f8b",
  "78a02c76358800af2b4d38b6844698f5feb90d57af65b94d15ec02b5356661f4",
  "41d7c6d8d9bebd6c21e819a859f98973cb1f8e26caf73c5938cc1f8130380d62",
  "62b8e3bf09bf1008512d3948f779635bc92beaf34357e37d6eeda0534aec154a",
  "71843676f01b408570b2b88678f6d38bc345c193d6f2ef8ee3bbd4f7b0522392",
  "b6a9ef8cf0228136199dab28d04cd2e6d011800b566043e2dfc78972f0f547c3",
  "966b48fdc752e674dd43ac14290e0ce5df941112ccb47ec50a71fcdc5d05c549",
  "182311459673d3b5492c5f51ed7f2d64041d4a19f5f8f89a5c63ce5de2ba7757",
  "12eea659fb8b9c9855542ffb8ca8e9b627aa75ee57f8ca6a53474a9d89622050",
  "e718fefa8e36bc5157b24c5abf4bce3ea6e74bc9dd52d2b202fb2b3c46640f4f",
  "5fd2cf289be806048cac36519eb689234581a71e1928874a7c64fb41ada9488f",
  "97b6e1dda69f554b141d0f8544b5333fec55f74b88d422e752d945c188174346",
  "38e94324298d92d5a7d032bba2dfee57d827b591dc1be25d8f57ddd63b724dba",
  "fc80be4a9e07234bf0ca4ddd332fc911ad175b32a593dc9fc28706c43e7b8b8f",
  "a6f352e74a14d714773e6133204897212f941db7ba1d74d97a3c7990efcc5128",
  "868c5ef509f28c53fe64be372f747ecc5a9b6079f1362383c7276346ed648bc9",
  "576f6d3c6d716d03ddd67e5ecfea87f39166e5216d4f1a23f598a71112ed5555",
  "de50881697024802374db84cb7dd8278ce6201b552dc1b1ad024049cc37c9d73",
  "3a5176c9b744da8a4999fdbc4139b62c529403531fd4c049efd755e95ab38063",
  "89d42cd031d23915ba45c3a6cc0735adc3212e3450c5900c1133b5239ddf6031"
];
