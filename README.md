# Toshkent poyga

Brauzerda o‘ynaladigan mashina poygasi, Blur (2010) uslubidagi aslahalar bilan. Bir kishi xona ochadi va 3 xonali kod oladi, qolganlar shu kod va ismi bilan kiradi. Bitta xonada 8 tagacha o‘yinchi.

![Poyganing boshlanishi: svetofor, start va birinchi burilish](rasm/boshlanish.webp)

| Toshkent | Toshkent City | Chimyon |
|---|---|---|
| ![Toshkent: kechki yomg‘ir, yo‘l oxirida teleminora](rasm/shahar.jpg) | ![Toshkent City: tungi neon va ho‘l asfalt](rasm/tungi.jpg) | ![Chimyon: kunduzgi yengil qor](rasm/chimyon.jpg) |
| **Samarqand** | **Qizilqum** | **Garaj** |
| ![Samarqand: Registon va koshinli uylar](rasm/samarqand.jpg) | ![Qizilqum: cho‘l va qal’a](rasm/qizilqum.jpg) | ![Xona: o‘yinchilar ro‘yxati va mashina](rasm/garaj.jpg) |

## Nimalar bor

- Beshta zona: Toshkent (kechki yomg‘ir), Toshkent City (tungi neon), Chimyon (kunduz, yengil qor), Samarqand va Qizilqum (quyoshli). Har birining trassasi va manzarasi boshqa.
- To‘rt klass: S, A, B, C. Jigulidan Chirongacha, har mashinaning o‘z yurishi va dvigatel ovozi bor. Garajda mashina nomi yonidagi tugma ovozni eshittiradi.
- Tez o‘yin: mashinalar burilishni yuqori tezlikda oladi, devorga tekkan esa vaqt yo‘qotadi.
- Kimga nima tekkani ko‘rinadi: o‘ng tomonda ro‘yxat, raqib ustida zarar soni.
- Do‘stlar bilan o‘ynashga mo‘ljallangan: Wi-Fi uzilsa, mashinangiz 25 soniya poygada kutadi, xonadagi joyingiz esa 2 daqiqa saqlanadi. Xona egasi chiqib ketsa, egalik boshqa odamga o‘tadi.
- Yomg‘ir, qor, tuman va akslar sozlamadagi **Nam asfalt, qor, tuman va yorug‘lik** bilan o‘chiriladi.

## Ishga tushirish

[Node.js](https://nodejs.org) kerak (18 yoki yangiroq). Birinchi safar kutubxonalarni yuklash uchun internet kerak bo‘ladi, keyin kerak emas.

- Linux, macOS: `./ishga-tushirish.sh`
- Windows: `ishga-tushirish.bat` ustiga ikki marta bosing

Oynada ikki xil manzil chiqadi. `localhost` faqat shu kompyuterda ochiladi. Ikkinchisini (masalan, `http://192.168.1.5:3200`) bitta Wi-Fi’dagi boshqa telefon va kompyuterlarda oching.

Boshqa qurilmada ochilmasa, odatda kompyuterning xavfsizlik devori 3200-portni to‘sgan bo‘ladi. Portni almashtirish: `PORT=4000 ./ishga-tushirish.sh`.

## O‘yin

1. Ismingizni yozing, klass (S, A, B, C), mashina va rang tanlang, **Xona ochish** ni bosing. Xonadagilar hammasi xona egasi tanlagan klassda haydaydi.
2. Kodni ayting yoki **Havolani nusxalash** orqali yuboring. Havolada kod tayyor turadi.
3. Hamma **Tayyorman** ni bosgach, xona egasi poygani boshlaydi.

| Klaviatura | Vazifasi |
|---|---|
| W S | gaz, tormoz va orqaga |
| A D | burilish |
| Bo‘sh joy | qo‘l tormozi, sirpanish |
| ↑ | aslahani oldinga ishlatish |
| ↓ | aslahani orqaga ishlatish |
| ← → | aslahani almashtirish |
| 1 2 3 | aslahani raqami bilan tanlash |
| Shift (bosib turilsa) | orqaga qarash |
| R | trassaga qaytish |
| C | kamera |
| Esc | sozlama |

Telefonda ekran tugmalari chiqadi. Geympad ham ulanadi: RT gaz, LT tormoz, A qo‘l tormozi, RB aslaha oldinga, LB orqaga, X keyingi aslaha, Y trassaga qaytish.

Tepadagi orqa oynada ortingizdagilar ko‘rinib turadi, sozlamada o‘chirsa bo‘ladi. Teskari yo‘nalishda 1,2 soniyadan ko‘p yursangiz, mashina o‘zi oldinga qaratib qo‘yiladi, xuddi R bosilgandek.

O‘yin sekinlashsa, avval sozlamada **Nam asfalt, qor, tuman va yorug‘lik** ni o‘chiring, keyin tasvir sifatini pasaytiring.

FPS va ping poygada o‘ng yuqori burchakda turadi. Sozlamada kadr tezligi 30 dan 240 gacha tanlanadi. Brauzer monitor tezligidan oshira olmaydi: 60 Hz ekranda 144 tanlansa ham 60 chiqadi. Fizika har doim sekundiga 120 marta hisoblanadi, shuning uchun FPS mashinaning yurishiga ta’sir qilmaydi.

### Botlar

“Botlar bilan o‘ynash” 7 ta botli xona ochadi. Istalgan xonada egasi bot sonini (jami 8 mashinagacha) va darajasini tanlaydi: Oson, O‘rta, Qiyin, Usta. To‘la xonaga do‘stingiz kirsa, bitta bot joy bo‘shatadi. Bot mashinasi xona egasining klassidan olinadi. Fizikasi odamniki bilan bir xil, qo‘shimcha tezlik berilmaydi. O‘lchovlar `sinov/bot-tahlil.md` da.

## Aslahalar

Yo‘ldagi belgilar ustidan o‘tsangiz, aslaha olasiz. Bir vaqtda 3 tagacha saqlanadi, olingan belgi 6 soniyada qayta chiqadi.

| Aslaha | Oldinga | Orqaga | Zarar |
|---|---|---|---|
| Shunt | oldindagi eng yaqin raqibni quvib uradi | yo‘lda to‘siq bo‘lib qoladi | 35 |
| Bolt | ketma-ket 3 ta o‘q; mina va Shunt’ni ham yo‘q qiladi | orqaga 3 ta o‘q | 9 × 3 |
| Shock | birinchi ketayotganning oldiga 3 ta chaqmoq maydoni; siz birinchi bo‘lsangiz, o‘zingizning oldingizga uzoqroqqa tushadi va o‘zingizga ham tegadi | xuddi shu | 16 |
| Barge | 13 metr ichidagilarni itaradi, minalarni yo‘q qiladi | xuddi shu | 12 |
| Mine | oldinga uloqtiriladi | orqaga qo‘yiladi | 30 |
| Shield | 5 soniya hech narsa tegmaydi | xuddi shu | |
| Nitro | 2,4 soniya keskin tezlanish | keskin tormoz | |
| Repair | jonni to‘liq tiklaydi, jon to‘la bo‘lsa ham ishlatsa bo‘ladi | xuddi shu | |
| Magnit | 7 soniya yo‘lga yopishadi, burilish oldidan o‘zi sekinlaydi, rulni silliqlaydi | xuddi shu | |

Shunt yoki Mine tekkan mashina bir ag‘darilib, oldinga qarab tushadi va 0,4 soniyada yana boshqariladi.

Jon 100. Devorga qattiq urilish ham jonni oladi (bir urilishda ko‘pi bilan 5), lekin o‘zi portlatmaydi. Jon tugasa mashina portlaydi va 2,6 soniyadan keyin to‘la jon bilan qaytadi. Qaytganda oldingi tezligining 70% i bilan yuradi: kamida 54, ko‘pi bilan 150 km/soat, burilish oldida esa unga mos sekinroq. Sizni Shunt quvlayotgan bo‘lsa, ekranda masofasi chiqadi: keskin chetga qoching, qalqon yoqing yoki orqaga Bolt oting.

## Fayllar

| Joy | Ichida |
|---|---|
| `umumiy/fizika.js` | mashina fizikasi (shina, tormoz, burilish, to‘qnashuv) |
| `umumiy/mashinalar.js` | mashinalar, klasslar va shina sozlamalari |
| `umumiy/klass.js` | klass qoidalari va o‘lchangan ko‘rsatkichlar |
| `web/kuzov.js`, `web/shakllar.js` | kodda yasaladigan mashina kuzovlari |
| `umumiy/yol.js` | trassa |
| `umumiy/tarmoq.js` | paket formati, raqibni silliq ko‘rsatish, vaqtni moslash |
| `umumiy/qurol.js` | aslahalar soni, joyi va mashinaga ta’siri |
| `server.js` | xonalar, aylana va marra hakamligi |
| `jang.js` | aslahalar hakami: kim oldi, kimga tegdi, jon |
| `web/` | sahifa, 3D sahna, ovoz |
| `rasm/` | shu sahifadagi rasmlar |
| `ovozlar/` | har mashinaning dvigatel ovozi va ularni yozadigan dastur |
| `bot.js` | botlar miyasi |
| `sinov/` | sinovlar va o‘lchovlar |
| `godot/` | alohida Godot prototipi, bu o‘yinga bog‘liq emas |

## Tekshirish

```bash
npm test                       # fizika, effekt, xona, aslaha, ovoz va bot sinovlari, bir daqiqacha
npm run bot-tahlil             # botlar qanday yurishini o‘lchaydi
npm run olchov                 # eski va yangi fizika yonma-yon
node sinov/klaviatura.mjs      # faqat klaviatura bilan haydab bo‘ladimi
node sinov/aylana.mjs          # hamma mashinaning aylana vaqti
node sinov/tarmoq-olchov.mjs   # raqib joyi qancha xato ko‘rinadi
node sinov/yuklama.mjs 6 45     # to‘la xonalar yuki: tik vaqti, KB/s, xotira
node sinov/ui.mjs               # ekranlar: ustma-ust tushish, kesilgan matn (Chrome kerak)
```

Fizika o‘lchovlari `sinov/natija.md` da.

## Modellar va ovozlar

Jiguli, BMW va Batmobil modellari Sketchfab’dan, CC BY 4.0: Abram, Mpgs Studios, kulonee. Chiron, Aventador va 458 Italia modellarining manbasi hali yozilmagan. Batafsil: `modellar/MUALLIFLAR.md`.

Dvigatel ovozlari [Firing Order](https://github.com/Meenic/firing-order) dasturida hisoblangan (Meenic, MIT). Batafsil: `ovozlar/MUALLIFLAR.md`. Barlow shrifti OFL litsenziyasida.

Kod Apache License 2.0 bo‘yicha (`LICENSE`, `NOTICE`). 3D modellarning litsenziyasi alohida: `modellar/MUALLIFLAR.md`. Chiron, Aventador va 458 Italia modellarining manbasi noma’lum. Mashina va brend nomlari egalariga tegishli.
