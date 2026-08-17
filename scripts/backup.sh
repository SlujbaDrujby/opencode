#!/usr/bin/env bash
# Бэкап проекта Enfance-Famille на HDD-архив.
# Использование: scripts/backup.sh [--full]
#  - без флагов: только исходники (без node_modules/.next)
#  --full: полный бэкап (включая node_modules, .next) — медленно, редко
set -euo pipefail

SRC="${SRC:-/home/cyberdj/ef-site}"
DEST="${DEST:-/media/cyberdj/HDD_1/backup/ef-site}"
STAMP="$(date +%Y%m%d-%H%M%S)"
LOG="$DEST/last-backup.log"

mkdir -p "$DEST/archive" "$DEST/db"

EXCLUDES=(--exclude 'node_modules' --exclude '.next' --exclude '.git'
          --exclude '.env' --exclude '.secrets' --exclude '.turbo')

if [[ "${1:-}" == "--full" ]]; then
  EXCLUDES=(--exclude '.git' --exclude '.env' --exclude '.secrets')
fi

echo "[$(date '+%F %T')] Начало бэкапа ($([ "$#" -eq 1 ] && echo full || echo sources))" > "$LOG"

# Снапшот исходников с таймштампом
rsync -a --delete-during "${EXCLUDES[@]}" "$SRC/" "$DEST/snapshot/" >> "$LOG" 2>&1

# Инкрементальная версия (только изменённые файлы, с историей)
rsync -a --link-dest="$DEST/last/" "${EXCLUDES[@]}" "$SRC/" "$DEST/archive/$STAMP/" >> "$LOG" 2>&1 || true

# Ротирование: держим 30 последних архивных снапшотов
ls -1t "$DEST/archive" 2>/dev/null | tail -n +31 | xargs -r -I{} rm -rf "$DEST/archive/{}"

rm -f "$DEST/last"
ln -s "$DEST/archive/$STAMP" "$DEST/last" 2>/dev/null || true

# Зашифрованный дамп БД (если postgres поднят и есть доступ)
if command -v pg_dump >/dev/null 2>&1 && [[ -n "${DATABASE_URL:-}" ]]; then
  pg_dump "$DATABASE_URL" | gzip | openssl enc -aes-256-cbc -salt \
    -pbkdf2 -pass env:BACKUP_PASSPHRASE \
    -out "$DEST/db/$(date +%Y%m%d-%H%M%S).sql.gz.enc" >> "$LOG" 2>&1 \
    && find "$DEST/db" -name '*.sql.gz.enc' -mtime +30 -delete
fi

echo "[$(date '+%F %T')] Бэкап завершён → $DEST" >> "$LOG"
cat "$LOG" | tail -3
