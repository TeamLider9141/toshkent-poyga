// Mashinalar sozlamasi. Hamma mashina bitta fizikada yuradi, farqi faqat shu sonlarda.
// Kuch ko‘rsatkichlari haqiqiy mashinaniki emas: hammasi bir aylanani deyarli teng vaqtda o‘tadigan qilib tanlangan
// (node sinov/aylana.mjs buni tekshiradi). a, b: og‘irlik markazidan o‘qlargacha, mx: kuzov markazining og‘irlik markaziga nisbatan siljishi.
// Jiguli yengil va burilishda chaqqon, Batmobil to‘g‘rida tez, BMW o‘rtada.
// klass: S eng tez, C eng sekin.
export const KLASSLAR = ['S', 'A', 'B', 'C'];
export const MASHINALAR = {
  jiguli: {
    nom: 'Jiguli 2106', klass: 'C', izoh: 'Yengil, burilishda chaqqon', model: 'jiguli',
    massa: 1040, inersiya: 1500, a: 1.16, b: 1.26, iz: 1.40, cg: 0.46, gildirak: 0.30, uzun: 4.12, en: 1.62, mx: -0.284,
    mu: 1.30, kuch: 262, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.74, cla: 0.55,
  },
  bmw: {
    nom: 'BMW M4 CSL', klass: 'B', izoh: 'Har joyda bir tekis', model: 'bmw',
    massa: 1625, inersiya: 2700, a: 1.38, b: 1.45, iz: 1.61, cg: 0.48, gildirak: 0.34, uzun: 4.79, en: 1.92, mx: -0.132,
    mu: 1.27, kuch: 455, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7200, aylKuch: 6000,
    cda: 0.72, cla: 0.9,
  },
  batmobil: {
    nom: 'Batmobil 1989', klass: 'A', izoh: 'Og‘ir, to‘g‘ri yo‘lda tez', model: 'batmobil',
    massa: 1880, inersiya: 3700, a: 1.72, b: 1.66, iz: 1.73, cg: 0.44, gildirak: 0.36, uzun: 5.6, en: 2.1, mx: 0,
    mu: 1.24, kuch: 590, uzatma: [3.0, 2.05, 1.5, 1.16, 0.92, 0.74], bosh: 3.8, aylMax: 7000, aylKuch: 5800,
    cda: 0.70, cla: 1.1,
  },
  chiron: {
    nom: 'Bugatti Chiron', klass: 'S', izoh: 'Kuchli tezlanish', model: 'chiron', rang: '#11161e',
    massa: 1900, inersiya: 3150, a: 1.39, b: 1.33, iz: 1.68, cg: 0.44, gildirak: 0.35, uzun: 4.60, en: 2.04, mx: 0.03,
    mu: 1.23, kuch: 585, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 3.9, aylMax: 7200, aylKuch: 6000,
    cda: 0.76, cla: 0.95,
  },
  aventador: {
    nom: 'Lamborghini Aventador', klass: 'S', izoh: 'Yuqori tezlikda barqaror', model: 'aventador', rang: '#ff6500',
    massa: 1570, inersiya: 2650, a: 1.40, b: 1.32, iz: 1.68, cg: 0.42, gildirak: 0.35, uzun: 4.74, en: 2.04, mx: 0.04,
    mu: 1.24, kuch: 450, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.5, aylMax: 8400, aylKuch: 7000,
    cda: 0.73, cla: 1.04,
  },
  italia: {
    nom: 'Ferrari 458 Italia', klass: 'A', izoh: 'Burilishda aniq', model: 'italia', rang: '#e00508',
    massa: 1450, inersiya: 2300, a: 1.40, b: 1.32, iz: 1.61, cg: 0.44, gildirak: 0.35, uzun: 4.53, en: 1.97, mx: 0.04,
    mu: 1.25, kuch: 365, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.8, aylMax: 9000, aylKuch: 7500,
    cda: 0.70, cla: 0.83,
  },
  nexia: {
    nom: 'Daewoo Nexia', klass: 'C', izoh: 'To‘g‘ri yo‘lda tezroq', rang: '#d9dde2',
    massa: 1010, inersiya: 1550, a: 1.159, b: 1.361, iz: 1.42, cg: 0.46, gildirak: 0.29, uzun: 4.48, en: 1.66, mx: -0.171,
    mu: 1.3, kuch: 262, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.74, cla: 0.55,
  },
  matiz: {
    nom: 'Daewoo Matiz', klass: 'C', izoh: 'Kichkina va epchil', rang: '#d3202b',
    massa: 820, inersiya: 1050, a: 1.123, b: 1.217, iz: 1.3, cg: 0.46, gildirak: 0.27, uzun: 3.5, en: 1.5, mx: -0.017,
    mu: 1.3, kuch: 210, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.7, cla: 0.55,
  },
  damas: {
    nom: 'Daewoo Damas', klass: 'C', izoh: 'Kuchli tortadi, burilishda og‘ir', rang: '#f2f4f6',
    massa: 930, inersiya: 1250, a: 0.94, b: 0.94, iz: 1.25, cg: 0.47, gildirak: 0.275, uzun: 3.48, en: 1.4, mx: -0.14,
    mu: 1.3, kuch: 240, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.8, cla: 0.55,
  },
  supra: {
    nom: 'Toyota Supra', klass: 'B', izoh: 'To‘g‘ri yo‘lda tez', rang: '#e8691b',
    massa: 1520, inersiya: 2450, a: 1.249, b: 1.301, iz: 1.53, cg: 0.46, gildirak: 0.335, uzun: 4.52, en: 1.81, mx: -0.061,
    mu: 1.27, kuch: 455, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7200, aylKuch: 6000,
    cda: 0.7, cla: 0.85,
  },
  skyline: {
    nom: 'Nissan Skyline GT-R', klass: 'B', izoh: 'Burilishda mahkam ushlaydi', rang: '#2456c7',
    massa: 1540, inersiya: 2500, a: 1.279, b: 1.386, iz: 1.49, cg: 0.47, gildirak: 0.335, uzun: 4.6, en: 1.79, mx: -0.121,
    mu: 1.28, kuch: 435, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7600, aylKuch: 6400,
    cda: 0.74, cla: 1.0,
  },
  impreza: {
    nom: 'Subaru Impreza WRX', klass: 'B', izoh: 'Yengil, burilishdan tez chiqadi', rang: '#1c3f9e',
    massa: 1420, inersiya: 2200, a: 1.219, b: 1.321, iz: 1.48, cg: 0.47, gildirak: 0.325, uzun: 4.46, en: 1.74, mx: -0.081,
    mu: 1.28, kuch: 405, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7400, aylKuch: 6200,
    cda: 0.74, cla: 0.85,
  },
  nexia: {
    nom: 'Daewoo Nexia', klass: 'C', izoh: 'To‘g‘ri yo‘lda tezroq', rang: '#ffffff',
    massa: 1010, inersiya: 1550, a: 1.159, b: 1.361, iz: 1.42, cg: 0.46, gildirak: 0.29, uzun: 4.48, en: 1.66, mx: -0.171,
    mu: 1.3, kuch: 262, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.74, cla: 0.55,
  },
  matiz: {
    nom: 'Daewoo Matiz', klass: 'C', izoh: 'Kichkina va epchil', rang: '#e00508',
    massa: 820, inersiya: 1050, a: 1.123, b: 1.217, iz: 1.3, cg: 0.46, gildirak: 0.27, uzun: 3.5, en: 1.5, mx: -0.017,
    mu: 1.3, kuch: 210, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.7, cla: 0.55,
  },
  damas: {
    nom: 'Daewoo Damas', klass: 'C', izoh: 'Kuchli tortadi, burilishda og‘ir', rang: '#ffffff',
    massa: 930, inersiya: 1250, a: 0.94, b: 0.94, iz: 1.25, cg: 0.47, gildirak: 0.275, uzun: 3.48, en: 1.4, mx: -0.14,
    mu: 1.3, kuch: 240, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.8, cla: 0.55,
  },
  supra: {
    nom: 'Toyota Supra', klass: 'B', izoh: 'To‘g‘ri yo‘lda tez', rang: '#ff6500',
    massa: 1520, inersiya: 2450, a: 1.249, b: 1.301, iz: 1.53, cg: 0.46, gildirak: 0.335, uzun: 4.52, en: 1.81, mx: -0.061,
    mu: 1.27, kuch: 455, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7200, aylKuch: 6000,
    cda: 0.7, cla: 0.85,
  },
  skyline: {
    nom: 'Nissan Skyline GT-R', klass: 'B', izoh: 'Burilishda mahkam ushlaydi', rang: '#8f98a3',
    massa: 1540, inersiya: 2500, a: 1.279, b: 1.386, iz: 1.49, cg: 0.47, gildirak: 0.335, uzun: 4.6, en: 1.79, mx: -0.121,
    mu: 1.28, kuch: 435, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7600, aylKuch: 6400,
    cda: 0.74, cla: 1.0,
  },
  impreza: {
    nom: 'Subaru Impreza WRX', klass: 'B', izoh: 'Yengil, burilishdan tez chiqadi', rang: '#1c3f9e',
    massa: 1420, inersiya: 2200, a: 1.219, b: 1.321, iz: 1.48, cg: 0.47, gildirak: 0.325, uzun: 4.46, en: 1.74, mx: -0.081,
    mu: 1.28, kuch: 405, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7400, aylKuch: 6200,
    cda: 0.74, cla: 0.85,
  },
  porsche: {
    nom: 'Porsche 911', klass: 'A', izoh: 'Burilishdan chiqishda kuchli', rang: '#ffe14a',
    massa: 1500, inersiya: 2350, a: 1.421, b: 1.029, iz: 1.6, cg: 0.44, gildirak: 0.35, uzun: 4.52, en: 1.85, mx: 0.151,
    mu: 1.25, kuch: 400, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.5, aylMax: 8400, aylKuch: 7000,
    cda: 0.7, cla: 0.95,
  },
  r8: {
    nom: 'Audi R8', klass: 'A', izoh: 'Har joyda bir tekis', rang: '#ffffff',
    massa: 1590, inersiya: 2500, a: 1.484, b: 1.166, iz: 1.64, cg: 0.44, gildirak: 0.35, uzun: 4.43, en: 1.94, mx: 0.214,
    mu: 1.25, kuch: 410, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.6, aylMax: 8600, aylKuch: 7200,
    cda: 0.72, cla: 1.0,
  },
  p1: {
    nom: 'McLaren P1', klass: 'S', izoh: 'Burilishda eng mahkam', rang: '#ff9d2e',
    massa: 1450, inersiya: 2350, a: 1.495, b: 1.175, iz: 1.64, cg: 0.42, gildirak: 0.35, uzun: 4.59, en: 1.95, mx: 0.285,
    mu: 1.26, kuch: 450, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.5, aylMax: 8400, aylKuch: 7000,
    cda: 0.73, cla: 1.3,
  },
  agera: {
    nom: 'Koenigsegg Agera', klass: 'S', izoh: 'Eng yuqori tezlik', rang: '#8f98a3',
    massa: 1430, inersiya: 2300, a: 1.463, b: 1.197, iz: 1.68, cg: 0.42, gildirak: 0.35, uzun: 4.3, en: 2.0, mx: 0.233,
    mu: 1.24, kuch: 470, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.4, aylMax: 8200, aylKuch: 6900,
    cda: 0.68, cla: 0.95,
  },
};
// Shina va yordamchilar: hamma mashinada bir xil.
export const SHINA = {
  kp: 0.11,        // eng ko‘p tortadigan bo‘ylama sirpanish (11%)
  ap: 0.14,        // eng ko‘p ushlaydigan burchak, tan (8 gradus)
  C: 1.38, E: 0.1, // cho‘qqidan keyingi pasayish: katta C keskinroq uziladi
  yuk: 0.09,       // yuk ortsa, ishqalanish shuncha kamayadi
  orqa: 1.1,       // orqa shina shuncha kuchliroq ushlaydi: mashina aylanib ketmaydi
  yonUshlash: 1.09, // yon ushlash koeffitsiyenti, bo‘ylama tormoz kuchini o‘zgartirmaydi
  rulErk: 1,       // oldingi shina cho‘qqi burchagining qancha qismigacha buriladi
  rulQosh: 0.098,  // yuqori tezlikda rulning zaxirasi, rad
  rulTez: 6.4,     // rul tezligi, rad/s
};
export const RANGLAR = ['#ff3d6e', '#ff9d2e', '#ffe14a', '#5dff8a', '#2ee6ff', '#5b8cff', '#b26bff', '#ffffff', ...Object.values(MASHINALAR).map(p => p.rang).filter(Boolean)].filter((r, i, a) => a.indexOf(r) === i);
