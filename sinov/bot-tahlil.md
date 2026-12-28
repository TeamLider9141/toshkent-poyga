# Botlar tahlili

Buyruq: `node sinov/bot-tahlil.mjs`. Hamma son shu buyruqda qayta hisoblanadi. Mashinalar: Bugatti Chiron, Batmobil 1989, BMW M4 CSL, Jiguli 2106 (har klassdan bittadan).

Botlar odam bilan bir xil fizikada yuradi: kuchi, ushlashi va tezligi oshirilmagan. Orqada qolgan o‘yinchini kutmaydi, oldinda ketganini sekinlatmaydi. Darajalar farqi: burilishda shinaning qancha qismini ishlatishi, qanchalik barvaqt tormozlashi, yo‘l chizig‘i, payqash vaqti, xatolari va aslaha ishlatishi.

| | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| burilishda ishlatadigan ushlash | 54% | 67% | 80% | 95% |
| payqash vaqti, s | 0.7 | 0.45 | 0.28 | 0.16 |
| burilishga ortiqcha tez kirish ehtimoli | 14% | 8% | 4% | 1.5% |
| aslaha haqida necha soniyada o‘ylaydi | 2.2 | 1.3 | 0.8 | 0.4 |

## Yakka aylana va sodda klaviatura modeli, s

**Diqqat: “model” ustunlari haqiqiy odam emas.** Bu oddiy dastur: rul yo to‘liq bosiladi, yo qo‘yiladi, qaror 0,15 s kechikadi, Nitro va Magnit yo‘q. Haqiqiy yaxshi o‘yinchi undan tez. Yangi: ushlashning 60% i, deyarli yo‘l o‘rtasidan. O‘rtacha: 75%. Tez: 87%, eng tez chiziqqa yaqin. Bu jadvalda hamma yakka va aslahasiz yuradi.

| Zona | model: yangi | model: o‘rtacha | model: tez | bot: Oson | bot: O‘rta | bot: Qiyin | bot: Usta |
|---|---|---|---|---|---|---|---|
| Toshkent | 71.6 | 64.5 | 60.0 | 65.0 | 59.1 | 54.2 | 50.6 |
| Chimyon | 81.2 | 72.2 | 66.1 | 74.2 | 66.8 | 60.9 | 56.4 |
| Samarqand | 58.0 | 52.1 | 47.9 | 52.9 | 47.7 | 43.7 | 40.8 |
| Qizilqum | 60.4 | 53.9 | 50.0 | 56.6 | 50.4 | 45.6 | 42.7 |
| Toshkent City | 75.9 | 69.5 | 65.7 | 69.0 | 63.5 | 58.9 | 55.7 |

## Haqiqiy o‘yinchi yozuvlari (eski fizika, 28-dekabr)

Bu yozuvlar ushlash oshirilishidan va devor ishqalanishi tuzatilishidan oldin olingan, shuning uchun yuqoridagi va pastdagi sonlar bilan to‘g‘ridan-to‘g‘ri solishtirilmaydi. Tahlil: `node sinov/yozuv-tahlil.mjs fayl.json.gz`.

| Trassa | O‘yinchi aylanalari, s | Eng tez botning eng yaxshi aylanasi, s | O‘yinchi devorda, s |
|---|---|---|---|
| Qizilqum, A | 66.6, 54.4, 51.8 | 55.8 | 11 |
| Toshkent City, A | 68.7, 57.8, 52.8 | 65.5 | 12 |
| Chimyon, S | 49.5, 54.6, 53.9 | 65.6 | 24 |
| Toshkent, S | 66.9, 50.0, 56.6, 52.6, 50.5 | 58.2 | 26 |

O‘sha paytda devorga suyanib burilish toza haydashdan tez edi. Endi unday emas (sinov/fizika.test.mjs).

## Sakkizta bot birga

Vaqtlar: eng tez / o‘rtacha (mediana) / eng sekin aylana, birinchisi hisobga olinmagan. Devor, qaytish, to‘qnashuv, aslaha, portlash va o‘rin almashishi: bitta mashinaning bitta aylanasiga. To‘qnashuv fizika qadamlarida sanaladi, bitta turtishuv bir nechta bo‘lib chiqishi mumkin. Zarba/otish: hujum aslahasining bir otishiga to‘g‘ri kelgan zarbalar (Bolt 3 ta o‘q, Shock 3 ta maydon, shuning uchun 1 dan oshishi mumkin).

| Zona | Daraja | Aylana, s | Marraga yetdi | Devor | Trassaga qaytish | To‘qnashuv | Aslaha | Zarba/otish | Portlash | O‘rin almashishi |
|---|---|---|---|---|---|---|---|---|---|---|
| Toshkent | Oson | 61.6 / 67.2 / 73.4 | 32/32 | 0.05 | 0.00 | 4.3 | 2.8 | 1.68 | 0.17 | 6.8 |
| Toshkent | O‘rta | 52.9 / 60.9 / 66.9 | 32/32 | 0.03 | 0.00 | 2.9 | 3.6 | 1.43 | 0.11 | 5.6 |
| Toshkent | Qiyin | 50.6 / 55.0 / 60.9 | 32/32 | 0.03 | 0.03 | 2.9 | 3.2 | 1.44 | 0.11 | 4.3 |
| Toshkent | Usta | 45.4 / 52.6 / 55.8 | 32/32 | 0.08 | 0.00 | 3.3 | 3.0 | 1.36 | 0.05 | 3.6 |
| Chimyon | Oson | 70.6 / 77.1 / 83.7 | 32/32 | 0.00 | 0.02 | 3.1 | 2.6 | 1.62 | 0.14 | 4.8 |
| Chimyon | O‘rta | 62.5 / 70.0 / 76.9 | 32/32 | 0.02 | 0.02 | 3.6 | 3.8 | 1.47 | 0.22 | 4.6 |
| Chimyon | Qiyin | 55.9 / 63.7 / 71.1 | 32/32 | 0.03 | 0.00 | 3.1 | 3.1 | 1.53 | 0.16 | 2.9 |
| Chimyon | Usta | 52.0 / 59.1 / 67.2 | 32/32 | 0.06 | 0.02 | 3.8 | 2.8 | 1.41 | 0.09 | 3.8 |
| Samarqand | Oson | 51.4 / 58.0 / 62.7 | 32/32 | 0.03 | 0.03 | 3.4 | 2.8 | 1.70 | 0.25 | 6.5 |
| Samarqand | O‘rta | 44.8 / 50.6 / 55.2 | 32/32 | 0.05 | 0.00 | 4.6 | 3.3 | 1.52 | 0.20 | 5.8 |
| Samarqand | Qiyin | 40.9 / 46.4 / 49.7 | 32/32 | 0.11 | 0.00 | 3.7 | 2.9 | 1.55 | 0.09 | 5.3 |
| Samarqand | Usta | 37.7 / 44.0 / 49.4 | 32/32 | 0.13 | 0.00 | 4.1 | 3.1 | 1.46 | 0.13 | 4.6 |
| Qizilqum | Oson | 54.6 / 59.7 / 64.1 | 32/32 | 0.08 | 0.00 | 3.1 | 2.8 | 1.64 | 0.14 | 7.1 |
| Qizilqum | O‘rta | 48.3 / 54.3 / 61.5 | 32/32 | 0.08 | 0.00 | 5.9 | 3.5 | 1.59 | 0.19 | 6.8 |
| Qizilqum | Qiyin | 42.6 / 48.1 / 56.0 | 32/32 | 0.05 | 0.00 | 3.2 | 3.0 | 1.42 | 0.09 | 5.1 |
| Qizilqum | Usta | 42.4 / 47.6 / 53.8 | 32/32 | 0.19 | 0.02 | 3.8 | 2.9 | 1.50 | 0.11 | 4.4 |
| Toshkent City | Oson | 66.0 / 71.8 / 76.5 | 32/32 | 0.02 | 0.00 | 4.2 | 2.9 | 1.62 | 0.19 | 6.9 |
| Toshkent City | O‘rta | 58.7 / 65.7 / 71.2 | 32/32 | 0.03 | 0.02 | 5.3 | 3.4 | 1.54 | 0.14 | 6.1 |
| Toshkent City | Qiyin | 52.4 / 59.6 / 66.8 | 32/32 | 0.03 | 0.02 | 5.1 | 3.6 | 1.33 | 0.14 | 3.7 |
| Toshkent City | Usta | 51.1 / 58.3 / 66.6 | 32/32 | 0.05 | 0.02 | 4.4 | 3.3 | 1.22 | 0.09 | 2.8 |

## Aslahalar: ishlatilgani va bir otishga zarba

| Aslaha | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| shunt | 93 ta, 0.89 | 110 ta, 0.79 | 96 ta, 0.69 | 89 ta, 0.56 |
| barge | 104 ta, 1.61 | 135 ta, 1.40 | 102 ta, 1.34 | 94 ta, 1.28 |
| nitro | 128 ta | 167 ta | 173 ta | 176 ta |
| bolt | 142 ta, 2.86 | 175 ta, 2.66 | 147 ta, 2.65 | 152 ta, 2.47 |
| shock | 78 ta, 1.65 | 89 ta, 1.35 | 84 ta, 1.20 | 79 ta, 1.13 |
| magnit | 168 ta | 235 ta | 236 ta | 216 ta |
| mine | 124 ta, 0.88 | 137 ta, 0.82 | 120 ta, 0.86 | 107 ta, 0.85 |
| repair | 50 ta | 61 ta | 39 ta | 39 ta |
| shield | 6 ta | 20 ta | 15 ta | 19 ta |

## Aralash poyga: har darajadan 2 ta bot, 8 poyga, o‘rtacha o‘rin

Bir poygada hamma mashina bir xil, startdagi o‘rinlar almashib turadi.

| Zona | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| Toshkent | 7.5 (0 g‘alaba) | 5.4 (0 g‘alaba) | 2.8 (3 g‘alaba) | 2.3 (5 g‘alaba) |
| Chimyon | 7.5 (0 g‘alaba) | 5.4 (0 g‘alaba) | 3.1 (1 g‘alaba) | 2.0 (7 g‘alaba) |
| Samarqand | 7.5 (0 g‘alaba) | 5.4 (0 g‘alaba) | 2.6 (4 g‘alaba) | 2.6 (4 g‘alaba) |
| Qizilqum | 7.5 (0 g‘alaba) | 5.3 (0 g‘alaba) | 3.1 (2 g‘alaba) | 2.1 (6 g‘alaba) |
| Toshkent City | 7.5 (0 g‘alaba) | 5.1 (0 g‘alaba) | 3.3 (2 g‘alaba) | 2.1 (6 g‘alaba) |

## Serverga yuki

8 bot, sekundiga 30 tik: o‘rtacha 0.11 ms, 99% i 0.22 ms dan kam, eng ko‘pi 24.6 ms. Bitta tikka 33 ms bor. Aslahalar hakami ham shu ichida, tarmoqqa yuborish kirmaydi.
