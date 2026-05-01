#!/bin/bash
set -e

echo "==> Building web UI..."
cd web_ui
npm install
npm run build
cd ..

echo "==> Collecting Django static files..."
cd trustchain
python manage.py collectstatic --noinput --clear
cd ..

echo "==> Build complete."
