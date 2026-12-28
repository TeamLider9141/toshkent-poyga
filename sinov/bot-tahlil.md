# Botlar tahlili

Buyruq: `node sinov/bot-tahlil.mjs`. Hamma son shu buyruqda qayta hisoblanadi. Mashinalar: Bugatti Chiron, Batmobil 1989, BMW M4 CSL, Jiguli 2106 (har klassdan bittadan).

Botlar odam bilan bir xil fizikada yuradi: kuchi, ushlashi va tezligi oshirilmagan. Orqada qolgan o‘yinchini kutmaydi, oldinda ketganini sekinlatmaydi. Darajalar farqi: burilishda shinaning qancha qismini ishlatishi, qanchalik barvaqt tormozlashi, yo‘l chizig‘i, payqash vaqti, xatolari va aslaha ishlatishi.

| | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| burilishda ishlatadigan ushlash | 58% | 71% | 85% | 102% |
| payqash vaqti, s | 0.7 | 0.45 | 0.28 | 0.16 |
| burilishga ortiqcha tez kirish ehtimoli | 14% | 8% | 4% | 1.5% |
| aslaha haqida necha soniyada o‘ylaydi | 2.2 | 1.3 | 1.1 | 0.4 |

## Yakka aylana va sodda klaviatura modeli, s

**Diqqat: “model” ustunlari haqiqiy odam emas.** Bu oddiy dastur: rul yo to‘liq bosiladi, yo qo‘yiladi, qaror 0,15 s kechikadi, Nitro va Magnit yo‘q. Haqiqiy yaxshi o‘yinchi undan tez. Yangi: ushlashning 60% i, deyarli yo‘l o‘rtasidan. O‘rtacha: 75%. Tez: 87%, eng tez chiziqqa yaqin. Bu jadvalda hamma yakka va aslahasiz yuradi.

| Zona | model: yangi | model: o‘rtacha | model: tez | bot: Oson | bot: O‘rta | bot: Qiyin | bot: Usta |
|---|---|---|---|---|---|---|---|
| Toshkent | 71.6 | 64.5 | 60.0 | 63.2 | 58.1 | 54.2 | 49.9 |
| Chimyon | 81.2 | 72.2 | 66.1 | 72.7 | 65.8 | 61.0 | 55.5 |
| Samarqand | 58.0 | 52.1 | 47.9 | 51.4 | 46.8 | 43.7 | 40.2 |
| Qizilqum | 60.4 | 53.9 | 50.0 | 54.9 | 49.2 | 45.3 | 42.2 |
| Toshkent City | 75.9 | 69.5 | 65.7 | 67.6 | 62.4 | 58.7 | 55.1 |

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
| Toshkent | Oson | 63.7 / 65.9 / 69.6 | 32/32 | 0.06 | 0.00 | 3.9 | 3.0 | 1.73 | 0.16 | 6.8 |
| Toshkent | O‘rta | 55.4 / 59.7 / 64.7 | 32/32 | 0.05 | 0.00 | 4.6 | 3.4 | 1.65 | 0.14 | 6.4 |
| Toshkent | Qiyin | 50.9 / 55.7 / 61.8 | 32/32 | 0.11 | 0.00 | 4.0 | 3.4 | 1.49 | 0.14 | 5.7 |
| Toshkent | Usta | 47.4 / 51.3 / 54.1 | 32/32 | 0.11 | 0.00 | 4.1 | 2.7 | 1.40 | 0.05 | 3.3 |
| Chimyon | Oson | 67.4 / 76.3 / 81.6 | 32/32 | 0.02 | 0.00 | 3.6 | 2.8 | 1.72 | 0.17 | 6.3 |
| Chimyon | O‘rta | 61.4 / 69.1 / 73.2 | 32/32 | 0.05 | 0.02 | 3.9 | 3.5 | 1.52 | 0.19 | 4.3 |
| Chimyon | Qiyin | 59.1 / 63.1 / 69.1 | 32/32 | 0.06 | 0.00 | 2.6 | 3.8 | 1.43 | 0.14 | 3.7 |
| Chimyon | Usta | 53.1 / 57.6 / 62.9 | 32/32 | 0.11 | 0.03 | 2.6 | 3.1 | 1.32 | 0.09 | 2.5 |
| Samarqand | Oson | 47.8 / 55.4 / 60.8 | 32/32 | 0.06 | 0.03 | 3.4 | 2.7 | 1.79 | 0.22 | 6.0 |
| Samarqand | O‘rta | 42.7 / 49.6 / 53.1 | 32/32 | 0.16 | 0.00 | 3.3 | 3.4 | 1.60 | 0.14 | 5.6 |
| Samarqand | Qiyin | 43.3 / 48.9 / 54.5 | 32/32 | 0.06 | 0.00 | 6.2 | 3.5 | 1.55 | 0.22 | 6.8 |
| Samarqand | Usta | 37.8 / 42.8 / 46.7 | 32/32 | 0.20 | 0.02 | 4.7 | 2.7 | 1.47 | 0.14 | 5.4 |
| Qizilqum | Oson | 52.7 / 57.3 / 62.0 | 32/32 | 0.03 | 0.00 | 3.3 | 2.4 | 1.54 | 0.14 | 6.6 |
| Qizilqum | O‘rta | 48.6 / 53.1 / 61.4 | 32/32 | 0.06 | 0.00 | 4.5 | 3.3 | 1.70 | 0.25 | 7.2 |
| Qizilqum | Qiyin | 44.5 / 52.5 / 59.4 | 32/32 | 0.09 | 0.00 | 6.6 | 3.4 | 1.53 | 0.20 | 6.3 |
| Qizilqum | Usta | 38.7 / 45.5 / 50.9 | 32/32 | 0.22 | 0.00 | 3.5 | 2.9 | 1.40 | 0.09 | 3.7 |
| Toshkent City | Oson | 62.3 / 70.6 / 76.2 | 32/32 | 0.00 | 0.00 | 3.5 | 2.6 | 1.55 | 0.14 | 5.1 |
| Toshkent City | O‘rta | 58.2 / 64.1 / 69.3 | 32/32 | 0.00 | 0.00 | 4.3 | 3.5 | 1.40 | 0.11 | 4.0 |
| Toshkent City | Qiyin | 51.8 / 59.3 / 65.7 | 32/32 | 0.13 | 0.02 | 3.1 | 3.6 | 1.49 | 0.13 | 4.9 |
| Toshkent City | Usta | 47.7 / 56.1 / 64.1 | 32/32 | 0.02 | 0.00 | 4.1 | 3.1 | 1.27 | 0.11 | 3.9 |

## Aslahalar: ishlatilgani va bir otishga zarba

| Aslaha | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| shunt | 97 ta, 0.86 | 103 ta, 0.75 | 123 ta, 0.77 | 79 ta, 0.65 |
| mine | 110 ta, 0.91 | 129 ta, 0.86 | 122 ta, 0.86 | 119 ta, 0.80 |
| shock | 74 ta, 1.64 | 84 ta, 1.32 | 93 ta, 1.25 | 59 ta, 1.36 |
| nitro | 106 ta | 176 ta | 183 ta | 172 ta |
| magnit | 169 ta | 230 ta | 237 ta | 217 ta |
| barge | 104 ta, 1.64 | 117 ta, 1.62 | 116 ta, 1.42 | 89 ta, 1.18 |
| bolt | 151 ta, 2.79 | 179 ta, 2.66 | 175 ta, 2.64 | 135 ta, 2.43 |
| repair | 42 ta | 56 ta | 59 ta | 35 ta |
| shield | 13 ta | 17 ta | 22 ta | 21 ta |

## Aralash poyga: har darajadan 2 ta bot, 8 poyga, o‘rtacha o‘rin

Bir poygada hamma mashina bir xil, startdagi o‘rinlar almashib turadi.

| Zona | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| Toshkent | 7.5 (0 g‘alaba) | 5.2 (0 g‘alaba) | 3.1 (2 g‘alaba) | 2.2 (6 g‘alaba) |
| Chimyon | 7.5 (0 g‘alaba) | 5.3 (0 g‘alaba) | 3.5 (1 g‘alaba) | 1.7 (7 g‘alaba) |
| Samarqand | 7.5 (0 g‘alaba) | 5.0 (0 g‘alaba) | 3.4 (0 g‘alaba) | 2.1 (8 g‘alaba) |
| Qizilqum | 7.5 (0 g‘alaba) | 5.1 (0 g‘alaba) | 3.3 (2 g‘alaba) | 2.1 (6 g‘alaba) |
| Toshkent City | 7.5 (0 g‘alaba) | 5.4 (0 g‘alaba) | 3.0 (2 g‘alaba) | 2.1 (6 g‘alaba) |

## Serverga yuki

8 bot, sekundiga 30 tik: o‘rtacha 0.12 ms, 99% i 0.26 ms dan kam, eng ko‘pi 1.7 ms. Bitta tikka 33 ms bor. Aslahalar hakami ham shu ichida, tarmoqqa yuborish kirmaydi.
