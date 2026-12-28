// Zonalar: har biri alohida trassa, manzara va havo. Server, brauzer va sinovlar shu ro‘yxatni ishlatadi.
// Trassa shakli yol.js da, manzara web/ da. Bu yerda faqat nom va havo sozlamalari turadi.
// yomgir: 0 quruq, 1 jala. nam: asfalt namligi 0..1 (yomg‘ir to‘xtagan bo‘lsa ham yo‘l nam bo‘lishi mumkin).
// quyosh: osmondagi quyosh yo‘nalishi, null bo‘lsa ko‘rinmaydi. nur: yorug‘lik beradigan tomon.
export const ZONALAR = {
  shahar: { nom: 'Toshkent', izoh: 'Oqshom, Chorsu va teleminora', osmon: { tepa: 0x101b25, orta: 0x50585a, past: 0xffbe7d, tuman: 0x91765e }, zichlik: .0044, quyosh: [.97, .112, .125],
    yorug: { osmon: 0xd9eaff, yer: 0x807361, kuch: 1.45, nurRang: 0xffd8a2, nurKuch: 1.63, nur: [97, 26, 24] }, yomgir: .55, nam: 1 },
  chimyon: { nom: 'Chimyon', izoh: 'Tog‘ dovoni, archazor va jala', osmon: { tepa: 0x3c4a55, orta: 0x74828a, past: 0xa9b3b4, tuman: 0x7f8c90 }, zichlik: .0062, quyosh: null,
    yorug: { osmon: 0xd5e3ea, yer: 0x5a6152, kuch: 1.6, nurRang: 0xdfe8ee, nurKuch: .8, nur: [40, 80, 30] }, yomgir: 1, nam: 1 },
  samarqand: { nom: 'Samarqand', izoh: 'Registon, moviy gumbazlar, kunduzi', osmon: { tepa: 0x1f62b4, orta: 0x74aee0, past: 0xf4e6c8, tuman: 0xc9c6b6 }, zichlik: .0018, quyosh: [-.58, .55, -.6],
    yorug: { osmon: 0xdcecff, yer: 0xc2a97c, kuch: 2, nurRang: 0xffeccb, nurKuch: 3.1, nur: [-58, 55, -60] }, yomgir: 0, nam: 0 },
  qizilqum: { nom: 'Qizilqum', izoh: 'Sahro, qumtepalar va qadimiy qal’a', osmon: { tepa: 0x2b6cb0, orta: 0x9fbccb, past: 0xffdca6, tuman: 0xe2c193 }, zichlik: .0021, quyosh: [-.72, .26, .64],
    yorug: { osmon: 0xffe6c4, yer: 0xc89a66, kuch: 1.75, nurRang: 0xffd8a4, nurKuch: 3.1, nur: [-72, 30, 64] }, yomgir: 0, nam: 0 },
  tungi: { nom: 'Toshkent City', izoh: 'Tun, neon minoralar va yomg‘ir', osmon: { tepa: 0x04060d, orta: 0x141c34, past: 0x3b3560, tuman: 0x20263f }, zichlik: .0056, quyosh: null,
    yorug: { osmon: 0x8fa6d8, yer: 0x3a3c50, kuch: 1.25, nurRang: 0x9fb4e6, nurKuch: .7, nur: [-30, 80, 40] }, yomgir: .8, nam: 1 },
};
export const ASOSIY_ZONA = 'shahar';
