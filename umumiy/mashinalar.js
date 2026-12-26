// Mashinalar sozlamasi. Hamma mashina bitta fizikada yuradi, farqi faqat shu sonlarda.
// Kuch ko‘rsatkichlari haqiqiy mashinaniki emas: uchalasi bir aylanani deyarli teng vaqtda o‘tadigan qilib tanlangan
// (node sinov/aylana.mjs buni tekshiradi). a, b: og‘irlik markazidan o‘qlargacha, mx: kuzov markazining og‘irlik markaziga nisbatan siljishi.
// Jiguli yengil va burilishda chaqqon, Batmobil to‘g‘rida tez, BMW o‘rtada.
export const MASHINALAR = {
  jiguli: {
    nom: 'Jiguli 2106', izoh: 'Yengil, burilishda chaqqon', model: 'jiguli',
    massa: 1040, inersiya: 1500, a: 1.16, b: 1.26, iz: 1.40, cg: 0.46, gildirak: 0.30, uzun: 4.12, en: 1.62, mx: -0.284,
    mu: 1.30, kuch: 262, uzatma: [2.9, 1.95, 1.42, 1.1, 0.88], bosh: 4.3, aylMax: 7400, aylKuch: 6000,
    cda: 0.74, cla: 0.55,
  },
  bmw: {
    nom: 'BMW M4 CSL', izoh: 'Har joyda bir tekis', model: 'bmw',
    massa: 1625, inersiya: 2700, a: 1.38, b: 1.45, iz: 1.61, cg: 0.48, gildirak: 0.34, uzun: 4.79, en: 1.92, mx: -0.132,
    mu: 1.27, kuch: 455, uzatma: [3.2, 2.1, 1.52, 1.17, 0.93, 0.76], bosh: 3.9, aylMax: 7200, aylKuch: 6000,
    cda: 0.72, cla: 0.9,
  },
  batmobil: {
    nom: 'Batmobil 1989', izoh: 'Og‘ir, to‘g‘ri yo‘lda eng tez', model: 'batmobil',
    massa: 1880, inersiya: 3700, a: 1.72, b: 1.66, iz: 1.73, cg: 0.44, gildirak: 0.36, uzun: 5.6, en: 2.1, mx: 0,
    mu: 1.24, kuch: 590, uzatma: [3.0, 2.05, 1.5, 1.16, 0.92, 0.74], bosh: 3.8, aylMax: 7000, aylKuch: 5800,
    cda: 0.70, cla: 1.1,
  },
};
// Shina va yordamchilar: hamma mashinada bir xil.
export const SHINA = {
  kp: 0.11,        // eng ko‘p tortadigan bo‘ylama sirpanish (11%)
  ap: 0.14,        // eng ko‘p ushlaydigan burchak, tan (8 gradus)
  C: 1.38, E: 0.1, // cho‘qqidan keyingi pasayish: katta C keskinroq uziladi
  yuk: 0.09,       // yuk ortsa, ishqalanish shuncha kamayadi
  orqa: 1.1,       // orqa shina shuncha kuchliroq ushlaydi: mashina aylanib ketmaydi
  rulErk: 1,       // oldingi shina cho‘qqi burchagining qancha qismigacha buriladi
  rulQosh: 0.025,  // yuqori tezlikda rulning zaxirasi, rad
  rulTez: 3.2,     // rul tezligi, rad/s
};
export const RANGLAR = ['#ff3d6e', '#ff9d2e', '#ffe14a', '#5dff8a', '#2ee6ff', '#5b8cff', '#b26bff', '#ffffff'];
