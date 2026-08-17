#!/usr/bin/env bash
# Миграция сессий opencode: старый путь проекта -> новый
# Безопасно: бэкап БД, UPDATE, повторный запуск идемпотентен.
set -euo pipefail

DB="${DB:-$HOME/snap/code/254/.local/share/opencode/opencode.db}"
OLD_PATH="/media/cyberdj/HDD_1/Enfance-Famille_site"
NEW_PATH="/home/cyberdj/ef-site"
NEW_PROJECT_ID="8df3aca01a798535b23f594075a4f7f9f7461e55"

if [ ! -f "$DB" ]; then
  echo "БД не найдена: $DB" >&2
  echo "Укажи путь: DB=/path/to/opencode.db $0" >&2
  exit 1
fi

STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p /tmp/opencode/backup
cp "$DB" "/tmp/opencode/backup/opencode.db.$STAMP"
echo "Бэкап: /tmp/opencode/backup/opencode.db.$STAMP"

echo "Сессии старого пути до миграции:"
sqlite3 "$DB" "SELECT id, directory FROM session WHERE directory = '$OLD_PATH';"

sqlite3 "$DB" "
  UPDATE session
  SET directory = '$NEW_PATH',
      project_id = '$NEW_PROJECT_ID'
  WHERE directory = '$OLD_PATH';
"

echo "После миграции:"
sqlite3 "$DB" "SELECT id, project_id, directory FROM session WHERE directory = '$NEW_PATH';"
echo "Готово. Если чат не появился — закрой opencode полностью и запусти скрипт ещё раз (он идемпотентен)."
