#!/bin/bash
set -e

echo "==> Running database migrations..."
cd trustchain
python manage.py migrate --noinput

echo "==> Starting gunicorn on port ${PORT:-8080}..."
exec gunicorn trustchain_project.wsgi:application \
  --bind "0.0.0.0:${PORT:-8080}" \
  --workers 2 \
  --timeout 120 \
  --access-logfile -
