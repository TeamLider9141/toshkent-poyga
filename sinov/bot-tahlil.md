# Botlar tahlili

Buyruq: `node sinov/bot-tahlil.mjs`. Hamma son shu buyruqda qayta hisoblanadi. Mashinalar: Bugatti Chiron, Batmobil 1989, BMW M4 CSL, Jiguli 2106 (har klassdan bittadan).

Botlar odam bilan bir xil fizikada yuradi: kuchi, ushlashi va tezligi oshirilmagan. Orqada qolgan o‘yinchini kutmaydi, oldinda ketganini sekinlatmaydi. Darajalar farqi: burilishda shinaning qancha qismini ishlatishi, qanchalik barvaqt tormozlashi, yo‘l chizig‘i, payqash vaqti, xatolari va aslaha ishlatishi.

| | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| burilishda ishlatadigan ushlash | 49% | 59% | 67% | 73% |
| payqash vaqti, s | 0.7 | 0.45 | 0.28 | 0.18 |
| burilishga ortiqcha tez kirish ehtimoli | 16% | 10% | 6% | 2.5% |
| aslaha haqida necha soniyada o‘ylaydi | 2.2 | 1.3 | 0.8 | 0.5 |

## Yakka aylana va odam bilan solishtirish, s

Haqiqiy odam vaqti o‘lchanmagan. Solishtiruv uchun klaviatura modeli olingan (`sinov/klaviatura.mjs` dagi haydovchi asosida): rul yo to‘liq bosiladi, yo qo‘yiladi, qaror 0,15 s kechikadi. Yangi: 8 m/s² yon tezlanish, deyarli yo‘l o‘rtasidan. Oddiy: 10 m/s². Mohir: 11,5 m/s², eng tez chiziqqa yaqin. Bu jadvalda hamma yakka va aslahasiz yuradi (Nitro ham yo‘q).

| Zona | odam: yangi | odam: oddiy | odam: mohir | bot: Oson | bot: O‘rta | bot: Qiyin | bot: Usta |
|---|---|---|---|---|---|---|---|
| Toshkent | 79.5 | 71.9 | 67.0 | 79.7 | 72.9 | 67.8 | 64.0 |
| Chimyon | 91.4 | 82.0 | 75.1 | 92.7 | 84.4 | 77.6 | 72.9 |
| Samarqand | 64.3 | 58.1 | 53.8 | 65.4 | 59.4 | 55.0 | 51.8 |
| Qizilqum | 69.1 | 61.2 | 56.5 | 72.2 | 64.6 | 59.2 | 55.7 |
| Toshkent City | 84.7 | 77.8 | 73.3 | 83.4 | 77.2 | 72.3 | 68.9 |

## Sakkizta bot birga

Vaqtlar: eng tez / o‘rtacha (mediana) / eng sekin aylana, birinchisi hisobga olinmagan. Devor, qaytish, to‘qnashuv, aslaha, portlash va o‘rin almashishi: bitta mashinaning bitta aylanasiga. To‘qnashuv fizika qadamlarida sanaladi, bitta turtishuv bir nechta bo‘lib chiqishi mumkin. Zarba/otish: hujum aslahasining bir otishiga to‘g‘ri kelgan zarbalar (Bolt 3 ta o‘q, Shock 3 ta maydon, shuning uchun 1 dan oshishi mumkin).

| Zona | Daraja | Aylana, s | Marraga yetdi | Devor | Trassaga qaytish | To‘qnashuv | Aslaha | Zarba/otish | Portlash | O‘rin almashishi |
|---|---|---|---|---|---|---|---|---|---|---|
| Toshkent | Oson | 75.7 / 82.7 / 86.9 | 32/32 | 0.13 | 0.00 | 3.9 | 2.9 | 1.78 | 0.17 | 8.0 |
| Toshkent | O‘rta | 68.3 / 74.8 / 80.3 | 32/32 | 0.13 | 0.00 | 3.3 | 3.3 | 1.55 | 0.16 | 6.5 |
| Toshkent | Qiyin | 64.6 / 69.7 / 73.9 | 32/32 | 0.11 | 0.02 | 3.4 | 3.7 | 1.48 | 0.13 | 4.1 |
| Toshkent | Usta | 59.3 / 67.6 / 76.2 | 32/32 | 0.36 | 0.02 | 5.4 | 3.1 | 1.42 | 0.16 | 5.1 |
| Chimyon | Oson | 86.7 / 94.5 / 102.9 | 32/32 | 0.03 | 0.03 | 3.8 | 3.0 | 1.69 | 0.17 | 7.8 |
| Chimyon | O‘rta | 78.2 / 86.3 / 94.8 | 32/32 | 0.03 | 0.00 | 3.8 | 3.7 | 1.58 | 0.25 | 6.6 |
| Chimyon | Qiyin | 75.0 / 80.6 / 83.5 | 32/32 | 0.06 | 0.03 | 3.2 | 3.8 | 1.53 | 0.19 | 4.8 |
| Chimyon | Usta | 68.9 / 74.8 / 79.7 | 32/32 | 0.08 | 0.00 | 3.7 | 3.6 | 1.30 | 0.09 | 4.3 |
| Samarqand | Oson | 61.9 / 66.5 / 70.3 | 32/32 | 0.06 | 0.00 | 3.0 | 2.9 | 1.68 | 0.16 | 6.3 |
| Samarqand | O‘rta | 56.6 / 61.5 / 66.7 | 32/32 | 0.17 | 0.00 | 5.6 | 3.5 | 1.61 | 0.19 | 6.9 |
| Samarqand | Qiyin | 51.0 / 58.7 / 63.3 | 32/32 | 0.16 | 0.00 | 4.5 | 3.3 | 1.54 | 0.19 | 6.6 |
| Samarqand | Usta | 47.5 / 54.7 / 58.4 | 32/32 | 0.23 | 0.00 | 4.7 | 3.1 | 1.28 | 0.11 | 5.8 |
| Qizilqum | Oson | 70.4 / 75.2 / 82.8 | 32/32 | 0.14 | 0.00 | 4.2 | 2.8 | 1.77 | 0.25 | 8.0 |
| Qizilqum | O‘rta | 62.1 / 67.1 / 75.5 | 32/32 | 0.09 | 0.00 | 4.5 | 2.9 | 1.62 | 0.17 | 6.0 |
| Qizilqum | Qiyin | 57.6 / 62.2 / 66.3 | 32/32 | 0.16 | 0.02 | 4.5 | 2.9 | 1.52 | 0.14 | 5.4 |
| Qizilqum | Usta | 55.5 / 58.9 / 64.0 | 32/32 | 0.16 | 0.00 | 5.9 | 3.0 | 1.42 | 0.16 | 5.8 |
| Toshkent City | Oson | 79.3 / 85.3 / 89.2 | 32/32 | 0.13 | 0.03 | 3.7 | 3.2 | 1.63 | 0.17 | 7.3 |
| Toshkent City | O‘rta | 75.0 / 79.4 / 81.8 | 32/32 | 0.08 | 0.00 | 4.1 | 3.8 | 1.49 | 0.17 | 7.3 |
| Toshkent City | Qiyin | 69.8 / 76.7 / 80.5 | 32/32 | 0.14 | 0.02 | 6.4 | 3.7 | 1.55 | 0.20 | 6.1 |
| Toshkent City | Usta | 65.8 / 70.6 / 78.9 | 32/32 | 0.33 | 0.02 | 4.4 | 3.7 | 1.34 | 0.16 | 5.0 |

## Aslahalar: ishlatilgani va bir otishga zarba

| Aslaha | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| shunt | 99 ta, 0.84 | 111 ta, 0.76 | 114 ta, 0.77 | 120 ta, 0.71 |
| bolt | 165 ta, 2.85 | 174 ta, 2.64 | 180 ta, 2.58 | 165 ta, 2.27 |
| mine | 125 ta, 0.89 | 149 ta, 0.84 | 135 ta, 0.87 | 133 ta, 0.81 |
| magnit | 170 ta | 195 ta | 195 ta | 182 ta |
| shock | 90 ta, 1.78 | 95 ta, 1.67 | 107 ta, 1.72 | 92 ta, 1.46 |
| nitro | 124 ta | 149 ta | 177 ta | 177 ta |
| barge | 115 ta, 1.67 | 139 ta, 1.59 | 136 ta, 1.25 | 110 ta, 1.24 |
| shield | 8 ta | 18 ta | 15 ta | 22 ta |
| repair | 48 ta | 70 ta | 62 ta | 55 ta |

## Aralash poyga: har darajadan 2 ta bot, 8 poyga, o‘rtacha o‘rin

Bir poygada hamma mashina bir xil, startdagi o‘rinlar almashib turadi.

| Zona | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| Toshkent | 7.5 (0 g‘alaba) | 5.3 (0 g‘alaba) | 3.0 (2 g‘alaba) | 2.2 (6 g‘alaba) |
| Chimyon | 7.5 (0 g‘alaba) | 5.4 (0 g‘alaba) | 3.0 (2 g‘alaba) | 2.1 (6 g‘alaba) |
| Samarqand | 7.5 (0 g‘alaba) | 5.4 (0 g‘alaba) | 3.3 (1 g‘alaba) | 1.8 (7 g‘alaba) |
| Qizilqum | 7.5 (0 g‘alaba) | 5.5 (0 g‘alaba) | 3.2 (2 g‘alaba) | 1.8 (6 g‘alaba) |
| Toshkent City | 7.5 (0 g‘alaba) | 5.4 (0 g‘alaba) | 2.9 (3 g‘alaba) | 2.2 (5 g‘alaba) |

## Serverga yuki

8 bot, sekundiga 30 tik: o‘rtacha 0.11 ms, 99% i 0.23 ms dan kam, eng ko‘pi 2.9 ms. Bitta tikka 33 ms bor. Aslahalar hakami ham shu ichida, tarmoqqa yuborish kirmaydi.
