# Toshkent poyga

Brauzerda o‘ynaladigan mashina poygasi. Bir kishi xona ochadi va 6 xonali kod oladi, qolganlar shu kod va ismi bilan kiradi. Bitta xonada 8 tagacha o‘yinchi.

## Ishga tushirish

[Node.js](https://nodejs.org) kerak (18 yoki yangiroq). Birinchi safar kutubxonalarni yuklash uchun internet kerak bo‘ladi, keyin kerak emas.

- Linux, macOS: `./ishga-tushirish.sh`
- Windows: `ishga-tushirish.bat` ustiga ikki marta bosing

Oynada ikki xil manzil chiqadi. `localhost` faqat shu kompyuterda ochiladi. Ikkinchisini (masalan, `http://192.168.1.5:3200`) bitta Wi-Fi’dagi boshqa telefon va kompyuterlarda oching.

Boshqa qurilmada ochilmasa, odatda kompyuterning xavfsizlik devori 3200-portni to‘sgan bo‘ladi. Portni almashtirish: `PORT=4000 ./ishga-tushirish.sh`.

## O‘yin

1. Ismingizni yozing, mashina va rang tanlang, **Xona ochish** ni bosing.
2. Kodni ayting yoki **Havolani nusxalash** orqali yuboring. Havolada kod tayyor turadi.
3. Hamma **Tayyorman** ni bosgach, xona egasi poygani boshlaydi.

| Klaviatura | Vazifasi |
|---|---|
| W S yoki ↑ ↓ | gaz, tormoz va orqaga |
| A D yoki ← → | burilish |
| Bo‘sh joy | qo‘l tormozi, sirpanish |
| R | trassaga qaytish |
| C | kamera |
| Esc | sozlama |

Telefonda ekran tugmalari chiqadi. Geympad ham ulanadi: RT gaz, LT tormoz, A qo‘l tormozi, Y trassaga qaytish.

Sozlamada kadr tezligi 50 dan 100 gacha tanlanadi. Brauzer monitor tezligidan oshira olmaydi: 60 Hz ekranda 100 tanlansa ham 60 chiqadi. Fizika har doim sekundiga 120 marta hisoblanadi, shuning uchun FPS mashinaning yurishiga ta’sir qilmaydi.

## Fayllar

| Joy | Ichida |
|---|---|
| `umumiy/fizika.js` | mashina fizikasi (shina, tormoz, burilish, to‘qnashuv) |
| `umumiy/mashinalar.js` | mashinalar va shina sozlamalari |
| `umumiy/yol.js` | trassa |
| `umumiy/tarmoq.js` | paket formati, raqibni silliq ko‘rsatish, vaqtni moslash |
| `server.js` | xonalar, aylana va marra hakamligi |
| `web/` | sahifa, 3D sahna, ovoz |
| `sinov/` | sinovlar va o‘lchovlar |
| `godot/` | alohida Godot prototipi, bu o‘yinga bog‘liq emas |

## Tekshirish

```bash
npm test                       # fizika va xona sinovlari, 40 soniyacha
npm run olchov                 # eski va yangi fizika yonma-yon
node sinov/klaviatura.mjs      # faqat klaviatura bilan haydab bo‘ladimi
node sinov/aylana.mjs          # uch mashinaning aylana vaqti
node sinov/tarmoq-olchov.mjs   # raqib joyi qancha xato ko‘rinadi
```

Fizika o‘lchovlari `sinov/natija.md` da.

## Modellar

Mashina modellari Sketchfab’dan, CC BY 4.0: Abram, Mpgs Studios, kulonee. Batafsil: `modellar/MUALLIFLAR.md`. Barlow shrifti OFL litsenziyasida.
