#!/usr/bin/env bash
#
# Karagat — создание выделенной PostgreSQL базы.
#
# Запускать на сервере ОТ ROOT:
#   bash deploy/create_karagat_db.sh
#
# Скрипт идемпотентный: повторный запуск безопасен,
# роль и база создаются только при отсутствии.
#
# Переменные окружения (опционально, значения по умолчанию ниже:
#   DB_NAME      — имя базы данных (karagat)
#   DB_USER      — имя роли владельца (karagat)
#   DB_PASSWORD  — пароль роли (karagat)

set -euo pipefail

DB_NAME="${DB_NAME:-karagat}"
DB_USER="${DB_USER:-karagat}"
DB_PASSWORD="${DB_PASSWORD:-karagat}"

# Проверка, что мы root (нужно для перехода под пользователя postgres)
if [[ "$(id -u)" -ne 0 ]]; then
    echo "Ошибка: скрипт нужно запускать от root." >&2
    echo "Пример: sudo bash deploy/create_karagat_db.sh" >&2
    exit 1
fi

# Команда psql от имени системного пользователя postgres (без пароля)
run_psql() {
    su - postgres -c "psql -v ON_ERROR_STOP=1 -tAc \"$1\""
}

echo "==> Проверяю наличие PostgreSQL..."
if ! command -v psql >/dev/null 2>&1; then
    echo "Ошибка: psql не найден. Установите PostgreSQL: apt install postgresql" >&2
    exit 1
fi

echo "==> Проверяю роль '${DB_USER}'..."
role_exists="$(run_psql "SELECT 1 FROM pg_roles WHERE rolname = '${DB_USER}'")"
if [[ "${role_exists}" == "1" ]]; then
    echo "    Роль '${DB_USER}' уже существует — пропускаю."
else
    echo "    Создаю роль '${DB_USER}'..."
    run_psql "CREATE ROLE ${DB_USER} LOGIN PASSWORD '${DB_PASSWORD}'"
    echo "    Роль '${DB_USER}' создана."
fi

echo "==> Выдаю право CREATEDB (нужно для тестов Django)..."
run_psql "ALTER ROLE ${DB_USER} CREATEDB"
echo "    Право CREATEDB выдано."

echo "==> Проверяю базу данных '${DB_NAME}'..."
db_exists="$(run_psql "SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}'")"
if [[ "${db_exists}" == "1" ]]; then
    echo "    База '${DB_NAME}' уже существует — пропускаю."
else
    echo "    Создаю базу '${DB_NAME}' (владелец '${DB_USER}')..."
    run_psql "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER} ENCODING 'UTF8' LC_COLLATE 'en_US.UTF-8' LC_CTYPE 'en_US.UTF-8' TEMPLATE template0"
    echo "    База '${DB_NAME}' создана."
fi

echo ""
echo "Готово. Подключение:"
echo "  host: localhost"
echo "  port: 5432"
echo "  db:   ${DB_NAME}"
echo "  user: ${DB_USER}"
echo "  pass: ${DB_PASSWORD}"
echo ""
echo "Пример проверки:"
echo "  PGPASSWORD='${DB_PASSWORD}' psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c 'SELECT 1'"