// Mashinalar sozlamasi. Hamma mashina bitta fizikada yuradi, farqi faqat shu sonlarda.
// Kuch ko‘rsatkichlari haqiqiy mashinaniki emas. Klasslar bir-biridan aylanasiga 2-2,8 s farq qiladi: S 54,5, A 57,3, B 59,3, C 61 s.
// Klass ichida farq 1,5% dan kam, faqat fe’li har xil (sinov/klass.test.mjs tekshiradi, node sinov/aylana.mjs ko‘rsatadi). a, b: og‘irlik markazidan o‘qlargacha, mx: kuzov markazining og‘irlik markaziga nisbatan siljishi.
// Jiguli yengil va burilishda chaqqon, Batmobil to‘g‘rida tez, BMW o‘rtada.
// klass: S eng tez, C eng sekin. modeli yo‘qlarining kuzovi web/shakllar.js da. Damasning o‘qlari fizikada uzunroq: haqiqiysi bilan joyida aylanib ketadi.
export const KLASSLAR = ['S', 'A', 'B', 'C'];
export const MASHINALAR = {
  jiguli: {
    nom: 'Jiguli 2106', klass: 'C', izoh: 'Yengil, burilishda chaqqon', model: 'jiguli',
    massa: 1040, inersiya: 1500, a: 1.16, b: 1.26, iz: 1.40, cg: 0.46, gildirak: 0.30, uzun: 4.12, en: 1.62, mx: -0.284,
    mu: 1.16, kuch: 268, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.7, cla: 0.55,
  },
  bmw: {
    nom: 'BMW M4 CSL', klass: 'B', izoh: 'Har joyda bir tekis', model: 'bmw',
    massa: 1625, inersiya: 2700, a: 1.38, b: 1.45, iz: 1.61, cg: 0.48, gildirak: 0.34, uzun: 4.79, en: 1.92, mx: -0.132,
    mu: 1.235, kuch: 432, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7200, aylKuch: 6000,
    cda: 0.72, cla: 0.9,
  },
  batmobil: {
    nom: 'Batmobil 1989', klass: 'A', izoh: 'Og‘ir, to‘g‘ri yo‘lda tez', model: 'batmobil',
    massa: 1880, inersiya: 3700, a: 1.72, b: 1.66, iz: 1.73, cg: 0.44, gildirak: 0.36, uzun: 5.6, en: 2.1, mx: 0,
    mu: 1.26, kuch: 644, uzatma: [3.0, 2.05, 1.5, 1.16, 0.92, 0.74], bosh: 3.8, aylMax: 7000, aylKuch: 5800,
    cda: 0.68, cla: 1,
  },
  chiron: {
    nom: 'Bugatti Chiron', qisqa: 'Chiron', klass: 'S', izoh: 'Eng yuqori tezlik', model: 'chiron', rang: '#1c3f9e',
    massa: 1900, inersiya: 3150, a: 1.39, b: 1.33, iz: 1.68, cg: 0.44, gildirak: 0.35, uzun: 4.60, en: 2.04, mx: 0.03,
    mu: 1.29, kuch: 906, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 3.9, aylMax: 7200, aylKuch: 6000,
    cda: 0.72, cla: 1,
  },
  aventador: {
    nom: 'Lamborghini Aventador', qisqa: 'Aventador', klass: 'S', izoh: 'Yuqori tezlikda barqaror', model: 'aventador', rang: '#ff6500',
    massa: 1570, inersiya: 2650, a: 1.40, b: 1.32, iz: 1.68, cg: 0.42, gildirak: 0.35, uzun: 4.74, en: 2.04, mx: 0.04,
    mu: 1.3, kuch: 628, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.5, aylMax: 8400, aylKuch: 7000,
    cda: 0.74, cla: 0.95,
  },
  italia: {
    nom: 'Ferrari 458 Italia', klass: 'A', izoh: 'Burilishda aniq', model: 'italia', rang: '#e00508',
    massa: 1450, inersiya: 2300, a: 1.40, b: 1.32, iz: 1.61, cg: 0.44, gildirak: 0.35, uzun: 4.53, en: 1.97, mx: 0.04,
    mu: 1.29, kuch: 360, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.8, aylMax: 9000, aylKuch: 7500,
    cda: 0.72, cla: 0.9,
  },
  nexia: {
    nom: 'Daewoo Nexia', klass: 'C', izoh: 'To‘g‘ri yo‘lda tezroq', rang: '#ffffff',
    massa: 1010, inersiya: 1550, a: 1.159, b: 1.361, iz: 1.42, cg: 0.46, gildirak: 0.29, uzun: 4.48, en: 1.66, mx: -0.171,
    mu: 1.15, kuch: 270, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.68, cla: 0.55,
  },
  matiz: {
    nom: 'Daewoo Matiz', klass: 'C', izoh: 'Kichkina va epchil', rang: '#e00508',
    massa: 820, inersiya: 1150, a: 1.135, b: 1.23, iz: 1.3, cg: 0.46, gildirak: 0.27, uzun: 3.5, en: 1.5, mx: -0.005,
    mu: 1.19, kuch: 202, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.7, cla: 0.5,
  },
  damas: {
    nom: 'Daewoo Damas', klass: 'C', izoh: 'Baland kuzov, chaqqon start', rang: '#ffffff',
    massa: 930, inersiya: 1400, a: 1.16, b: 1.26, iz: 1.27, cg: 0.43, gildirak: 0.275, uzun: 3.48, en: 1.4, mx: -0.04,
    mu: 1.15, kuch: 250, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.75, cla: 0.5,
  },
  supra: {
    nom: 'Toyota Supra', klass: 'B', izoh: 'To‘g‘ri yo‘lda tez', rang: '#ff6500',
    massa: 1520, inersiya: 2450, a: 1.249, b: 1.301, iz: 1.53, cg: 0.46, gildirak: 0.335, uzun: 4.52, en: 1.81, mx: -0.061,
    mu: 1.22, kuch: 418, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7200, aylKuch: 6000,
    cda: 0.68, cla: 0.8,
  },
  skyline: {
    nom: 'Nissan Skyline GT-R', klass: 'B', izoh: 'Burilishda mahkam ushlaydi', rang: '#8f98a3',
    massa: 1540, inersiya: 2500, a: 1.279, b: 1.386, iz: 1.49, cg: 0.47, gildirak: 0.335, uzun: 4.6, en: 1.79, mx: -0.121,
    mu: 1.25, kuch: 372, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7600, aylKuch: 6400,
    cda: 0.76, cla: 1,
  },
  impreza: {
    nom: 'Subaru Impreza WRX', klass: 'B', izoh: 'Yengil, burilishdan tez chiqadi', rang: '#1c3f9e',
    massa: 1420, inersiya: 2200, a: 1.219, b: 1.321, iz: 1.48, cg: 0.47, gildirak: 0.325, uzun: 4.46, en: 1.74, mx: -0.081,
    mu: 1.245, kuch: 362, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7400, aylKuch: 6200,
    cda: 0.78, cla: 0.85,
  },
  porsche: {
    nom: 'Porsche 911', klass: 'A', izoh: 'Burilishdan chiqishda kuchli', rang: '#ffe14a',
    massa: 1500, inersiya: 2350, a: 1.299, b: 1.151, iz: 1.6, cg: 0.44, gildirak: 0.35, uzun: 4.52, en: 1.85, mx: 0.029,
    mu: 1.28, kuch: 406, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.5, aylMax: 8400, aylKuch: 7000,
    cda: 0.72, cla: 0.9,
  },
  r8: {
    nom: 'Audi R8', klass: 'A', izoh: 'Har joyda bir tekis', rang: '#ffffff',
    massa: 1590, inersiya: 2350, a: 1.378, b: 1.272, iz: 1.64, cg: 0.44, gildirak: 0.35, uzun: 4.43, en: 1.94, mx: 0.108,
    mu: 1.27, kuch: 432, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.6, aylMax: 8600, aylKuch: 7200,
    cda: 0.73, cla: 0.95,
  },
  p1: {
    nom: 'McLaren P1', klass: 'S', izoh: 'Burilishda eng mahkam', rang: '#ff9d2e',
    massa: 1450, inersiya: 2200, a: 1.388, b: 1.282, iz: 1.64, cg: 0.42, gildirak: 0.35, uzun: 4.59, en: 1.95, mx: 0.178,
    mu: 1.305, kuch: 580, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.5, aylMax: 8400, aylKuch: 7000,
    cda: 0.76, cla: 0.85,
  },
  agera: {
    nom: 'Koenigsegg Agera', qisqa: 'Agera', klass: 'S', izoh: 'Kuchli tezlanish', rang: '#8f98a3',
    massa: 1430, inersiya: 2150, a: 1.383, b: 1.277, iz: 1.68, cg: 0.42, gildirak: 0.35, uzun: 4.3, en: 2.0, mx: 0.153,
    mu: 1.29, kuch: 596, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76, 0.62], bosh: 4.4, aylMax: 8200, aylKuch: 6900,
    cda: 0.68, cla: 0.85,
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
  magnit: 1,       // Magnit bosimni shuncha qo‘shadi: 2 barobar yopishadi
};
// Tez o‘yin: hamma mashinaning ushlashi haqiqiy shinanikidan shuncha barobar katta. Yuqoridagi mu lar mashinalarning bir-biriga nisbatini beradi, umumiy tezlik shu bitta sonda.
export const USHLASH = 1.6;
for (const p of Object.values(MASHINALAR)) { p.mu *= USHLASH; p.cg /= USHLASH }// og‘irlik markazi ham shuncha past: yuk ko‘chishi o‘zgarmaydi, aks holda zarbadan keyin mashina o‘zi sirpanib qolardi
export const RANGLAR = ['#ff3d6e', '#ff9d2e', '#ffe14a', '#5dff8a', '#2ee6ff', '#5b8cff', '#b26bff', '#ffffff', '#11161e', ...Object.values(MASHINALAR).map(p => p.rang).filter(Boolean)].filter((r, i, a) => a.indexOf(r) === i);
