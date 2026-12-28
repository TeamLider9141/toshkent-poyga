// Zonalar: har biri alohida trassa, manzara va havo. Server, brauzer va sinovlar shu ro‘yxatni ishlatadi.
// Trassa shakli yol.js da, manzara web/ da. Bu yerda faqat nom va havo sozlamalari turadi.
// yomgir: 0 quruq, 1 jala. nam: asfalt namligi 0..1 (yomg‘ir to‘xtagan bo‘lsa ham yo‘l nam bo‘lishi mumkin).
// qor: yengil qor miqdori 0..1, g‘ildirakdan qor kukuni ko‘tariladi. namchil: ko‘lmaksiz, salgina nam asfalt (nam 0 bo‘lganda). Yozilmasa 0.
// bulut: past bulutlar quyuqligi, yozilmasa 1.
// quyosh: osmondagi quyosh yo‘nalishi, null bo‘lsa ko‘rinmaydi. nur: yorug‘lik beradigan tomon.
export const ZONALAR = {
  shahar: { nom: 'Toshkent', izoh: 'Oqshom, Chorsu va teleminora', osmon: { tepa: 0x101b25, orta: 0x50585a, past: 0xffbe7d, tuman: 0x91765e }, zichlik: .0052, quyosh: [.97, .112, .125],
    yorug: { osmon: 0xd9eaff, yer: 0x807361, kuch: 1.27, nurRang: 0xffd8a2, nurKuch: 1.63, nur: [97, 26, 24] }, yomgir: .55, nam: 1 },
  chimyon: { nom: 'Chimyon', izoh: 'Tog‘ dovoni, qishki kun va yengil qor', osmon: { tepa: 0x3f80c4, orta: 0x8fb9dd, past: 0xdfe8ee, tuman: 0xb9cad6 }, zichlik: .0032, quyosh: [-.5, .58, -.64],
    yorug: { osmon: 0xd3e4f5, yer: 0x98a2ab, kuch: 1.5, nurRang: 0xfff1dc, nurKuch: 2.9, nur: [-50, 58, -64] }, yomgir: 0, nam: 0, namchil: .25, qor: .6, bulut: .45 },
  samarqand: { nom: 'Samarqand', izoh: 'Registon, moviy gumbazlar, kunduzi', osmon: { tepa: 0x2f6fb4, orta: 0x86b6da, past: 0xf0dfc0, tuman: 0xcdbf9f }, zichlik: .0026, quyosh: [.62, .55, .56],
    yorug: { osmon: 0xdcecff, yer: 0xa58f6a, kuch: 1.5, nurRang: 0xfff0d0, nurKuch: 2.6, nur: [62, 55, 56] }, yomgir: 0, nam: 0 },
  qizilqum: { nom: 'Qizilqum', izoh: 'Sahro, qumtepalar va qadimiy qal’a', osmon: { tepa: 0x3d6b9a, orta: 0xc09a72, past: 0xffc98a, tuman: 0xd0a26c }, zichlik: .0034, quyosh: [-.72, .26, .64],
    yorug: { osmon: 0xffe6c4, yer: 0xb07b45, kuch: 1.35, nurRang: 0xffd09a, nurKuch: 2.4, nur: [-72, 30, 64] }, yomgir: 0, nam: 0 },
  tungi: { nom: 'Toshkent City', izoh: 'Tun, neon minoralar va yomg‘ir', osmon: { tepa: 0x04060d, orta: 0x141c34, past: 0x3b3560, tuman: 0x20263f }, zichlik: .0056, quyosh: null,
    yorug: { osmon: 0x8fa6d8, yer: 0x3a3c50, kuch: 1.25, nurRang: 0x9fb4e6, nurKuch: .7, nur: [-30, 80, 40] }, yomgir: .8, nam: 1 },
};
export const ASOSIY_ZONA = 'shahar';
