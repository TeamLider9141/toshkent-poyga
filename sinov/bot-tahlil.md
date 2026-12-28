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
| Toshkent | 80.1 | 72.5 | 67.6 | 80.3 | 72.9 | 68.0 | 64.2 |
| Chimyon | 91.9 | 82.4 | 75.8 | 92.7 | 84.3 | 77.7 | 73.0 |
| Samarqand | 64.9 | 58.7 | 54.4 | 65.5 | 59.6 | 55.0 | 51.9 |
| Qizilqum | 69.8 | 61.4 | 56.6 | 72.4 | 64.7 | 59.3 | 55.7 |
| Toshkent City | 85.1 | 78.2 | 74.0 | 83.5 | 77.3 | 72.6 | 69.1 |

## Sakkizta bot birga

Vaqtlar: eng tez / o‘rtacha (mediana) / eng sekin aylana, birinchisi hisobga olinmagan. Devor, qaytish, to‘qnashuv, aslaha, portlash va o‘rin almashishi: bitta mashinaning bitta aylanasiga. To‘qnashuv fizika qadamlarida sanaladi, bitta turtishuv bir nechta bo‘lib chiqishi mumkin. Zarba/otish: hujum aslahasining bir otishiga to‘g‘ri kelgan zarbalar (Bolt 3 ta o‘q, Shock 3 ta maydon, shuning uchun 1 dan oshishi mumkin).

| Zona | Daraja | Aylana, s | Marraga yetdi | Devor | Trassaga qaytish | To‘qnashuv | Aslaha | Zarba/otish | Portlash | O‘rin almashishi |
|---|---|---|---|---|---|---|---|---|---|---|
| Toshkent | Oson | 77.8 / 80.7 / 85.1 | 32/32 | 0.03 | 0.00 | 2.5 | 3.1 | 1.57 | 0.16 | 6.5 |
| Toshkent | O‘rta | 69.4 / 74.8 / 77.4 | 32/32 | 0.00 | 0.00 | 3.0 | 3.5 | 1.50 | 0.22 | 5.8 |
| Toshkent | Qiyin | 65.3 / 69.8 / 74.7 | 32/32 | 0.09 | 0.03 | 3.8 | 3.6 | 1.32 | 0.11 | 4.8 |
| Toshkent | Usta | 63.1 / 67.1 / 74.4 | 32/32 | 0.19 | 0.02 | 4.3 | 3.5 | 1.36 | 0.14 | 4.6 |
| Chimyon | Oson | 90.0 / 93.0 / 96.6 | 32/32 | 0.05 | 0.00 | 2.7 | 3.0 | 1.60 | 0.16 | 7.8 |
| Chimyon | O‘rta | 82.8 / 86.1 / 91.2 | 32/32 | 0.09 | 0.00 | 3.3 | 3.6 | 1.39 | 0.17 | 5.6 |
| Chimyon | Qiyin | 75.9 / 79.8 / 82.4 | 32/32 | 0.03 | 0.00 | 3.0 | 3.6 | 1.32 | 0.09 | 5.3 |
| Chimyon | Usta | 69.7 / 75.7 / 81.5 | 32/32 | 0.11 | 0.00 | 3.7 | 3.7 | 1.30 | 0.16 | 4.8 |
| Samarqand | Oson | 64.9 / 68.0 / 72.9 | 32/32 | 0.05 | 0.00 | 4.8 | 3.0 | 1.62 | 0.25 | 6.7 |
| Samarqand | O‘rta | 56.3 / 63.0 / 68.6 | 32/32 | 0.23 | 0.02 | 4.4 | 3.4 | 1.51 | 0.27 | 7.9 |
| Samarqand | Qiyin | 53.2 / 57.9 / 64.2 | 32/32 | 0.17 | 0.00 | 4.5 | 3.5 | 1.45 | 0.16 | 6.1 |
| Samarqand | Usta | 52.2 / 54.2 / 59.3 | 32/32 | 0.17 | 0.00 | 4.1 | 3.4 | 1.49 | 0.17 | 5.7 |
| Qizilqum | Oson | 71.5 / 75.4 / 78.9 | 32/32 | 0.09 | 0.00 | 5.7 | 2.7 | 1.66 | 0.22 | 7.4 |
| Qizilqum | O‘rta | 62.9 / 66.7 / 70.9 | 32/32 | 0.17 | 0.00 | 5.2 | 3.4 | 1.55 | 0.23 | 6.3 |
| Qizilqum | Qiyin | 57.8 / 60.8 / 65.3 | 32/32 | 0.19 | 0.00 | 4.5 | 2.9 | 1.45 | 0.13 | 6.6 |
| Qizilqum | Usta | 54.8 / 60.7 / 65.3 | 32/32 | 0.28 | 0.00 | 5.5 | 2.9 | 1.54 | 0.20 | 6.6 |
| Toshkent City | Oson | 81.2 / 84.3 / 88.2 | 32/32 | 0.06 | 0.00 | 2.7 | 2.9 | 1.62 | 0.14 | 6.1 |
| Toshkent City | O‘rta | 74.2 / 79.4 / 83.8 | 32/32 | 0.14 | 0.02 | 4.4 | 3.7 | 1.56 | 0.22 | 6.5 |
| Toshkent City | Qiyin | 68.8 / 73.7 / 78.0 | 32/32 | 0.14 | 0.03 | 4.9 | 3.9 | 1.61 | 0.16 | 6.2 |
| Toshkent City | Usta | 67.9 / 70.4 / 79.1 | 32/32 | 0.22 | 0.02 | 3.3 | 3.8 | 1.32 | 0.17 | 3.8 |

## Aslahalar: ishlatilgani va bir otishga zarba

| Aslaha | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| shunt | 93 ta, 0.84 | 129 ta, 0.81 | 107 ta, 0.67 | 118 ta, 0.66 |
| nitro | 120 ta | 175 ta | 181 ta | 176 ta |
| shield | 13 ta | 21 ta | 19 ta | 22 ta |
| mine | 135 ta, 0.89 | 148 ta, 0.84 | 138 ta, 0.83 | 138 ta, 0.82 |
| bolt | 159 ta, 2.66 | 166 ta, 2.65 | 187 ta, 2.45 | 189 ta, 2.42 |
| magnit | 157 ta | 193 ta | 208 ta | 190 ta |
| barge | 119 ta, 1.45 | 127 ta, 1.27 | 128 ta, 1.16 | 123 ta, 1.09 |
| shock | 91 ta, 1.86 | 109 ta, 1.73 | 97 ta, 1.49 | 98 ta, 1.55 |
| repair | 47 ta | 58 ta | 59 ta | 57 ta |

## Aralash poyga: har darajadan 2 ta bot, 8 poyga, o‘rtacha o‘rin

Bir poygada hamma mashina bir xil, startdagi o‘rinlar almashib turadi.

| Zona | Oson | O‘rta | Qiyin | Usta |
|---|---|---|---|---|
| Toshkent | 7.5 (0 g‘alaba) | 5.5 (0 g‘alaba) | 2.9 (3 g‘alaba) | 2.1 (5 g‘alaba) |
| Chimyon | 7.5 (0 g‘alaba) | 5.5 (0 g‘alaba) | 3.2 (1 g‘alaba) | 1.8 (7 g‘alaba) |
| Samarqand | 7.5 (0 g‘alaba) | 5.2 (0 g‘alaba) | 3.1 (3 g‘alaba) | 2.3 (5 g‘alaba) |
| Qizilqum | 7.5 (0 g‘alaba) | 5.3 (0 g‘alaba) | 3.0 (2 g‘alaba) | 2.3 (6 g‘alaba) |
| Toshkent City | 7.5 (0 g‘alaba) | 5.4 (0 g‘alaba) | 2.9 (2 g‘alaba) | 2.2 (6 g‘alaba) |

## Serverga yuki

8 bot, sekundiga 30 tik: o‘rtacha 0.11 ms, 99% i 0.18 ms dan kam, eng ko‘pi 3.0 ms. Bitta tikka 33 ms bor. Aslahalar hakami ham shu ichida, tarmoqqa yuborish kirmaydi.
