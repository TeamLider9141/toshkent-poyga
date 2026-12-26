#!/usr/bin/env bash
# Poyga serverini yoqadi. Kutubxonalar yo‘q bo‘lsa, bir marta yuklab oladi (internet faqat shunda kerak).
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then echo "Node.js topilmadi. https://nodejs.org saytidan LTS nusxasini o‘rnating."; exit 1; fi
if [ ! -d node_modules/three ] || [ ! -d node_modules/ws ]; then
  echo "Kutubxonalar yuklanmoqda, bu faqat birinchi safar..."
  npm install --no-audit --no-fund --no-update-notifier || { echo "Yuklanmadi. Internetni tekshirib, qayta urinib ko‘ring."; exit 1; }
fi
exec node server.js
