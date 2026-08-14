# Исследование и запуск проекта

Этот файл описывает, как запустить проект локально: **фронтенд** (Next.js) и **бэкенд** (Django).

## Структура

```
ithaki/
├── frontend/          # Next.js + TypeScript + Tailwind (основной сайт)
├── backend/           # Django REST API (меню, брони, тексты, e-mail)
├── docker-compose.yml # PostgreSQL + Redis для бэкенда (опционально)
└── docs/RUN.md        # этот файл
```

---

## 1. Бэкенд (Django)

### 1.1. Инфраструктура (PostgreSQL + Redis)

Есть **два** варианта — выберите один.

#### Вариант A — системный PostgreSQL (уже настроен)

На вашей машине роли и БД уже созданы:

```sql
-- выполнено один раз:
CREATE USER ithaki WITH PASSWORD 'ithaki' CREATEDB;
CREATE DATABASE ithaki OWNER ithaki;
GRANT ALL PRIVILEGES ON DATABASE ithaki TO ithaki;
```

Проверка подключения:

```bash
PGPASSWORD=ithaki psql -h localhost -U ithaki -d ithaki -c "SELECT 1;"
```

#### Вариант B — Docker (альтернатива)

```bash
# из корня проекта
docker compose up -d
```

Это поднимет:
- PostgreSQL на `127.0.0.1:5433`
- Redis на `127.0.0.1:6379`

Для Docker-варианта переключите порт в `.env`:

```env
POSTGRES_HOST=localhost
POSTGRES_PORT=5433
```

### 1.2. Установка зависимостей

```bash
cd backend
source venv/bin/activate      # если venv ещё создан
python -m venv venv           # создать venv (первый раз)
pip install -r requirements.txt
```

### 1.3. Конфигурация

Файл `backend/.env` уже создан со значениями по умолчанию. При необходимости правьте:

```env
# Django
DJANGO_DEBUG=true
DJANGO_SECRET_KEY=dev-only-change-me

# PostgreSQL
POSTGRES_DB=ithaki
POSTGRES_USER=ithaki
POSTGRES_PASSWORD=ithaki
POSTGRES_HOST=localhost
POSTGRES_PORT=5432            # 5433 для Docker-варианта

# CORS (фронтенд)
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Email (dev: вывод в консоль)
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
```

### 1.4. Миграции и суперпользователь

```bash
cd backend && source venv/bin/activate
python manage.py migrate --noinput
python manage.py createsuperuser --noinput \
  --username admin \
  --email admin@ithaki.local \
  --password admin123   # только для dev!
```

### 1.5. Запуск сервера

```bash
cd backend && source venv/bin/activate
python manage.py runserver 0.0.0.0:8000
```

Проверка API:

```bash
curl http://127.0.0.1:8000/api/                 # список эндпоинтов
curl http://127.0.0.1:8000/api/menu/            # меню (пусто до seed)
curl http://127.0.0.1:8000/api/translations/    # тексты (переопределения из БД)
```

Админ-панель Django: http://127.0.0.1:8000/django-admin/

---

## 2. Фронтенд (Next.js)

```bash
cd frontend
npm install        # первый раз
npm run dev
```

Открыть: http://localhost:3000

Продакшн-сборка:

```bash
npm run build && npm start
```

---

## 3. Быстрый старт (в двух терминалах)

Терминал 1 — бэкенд:

```bash
cd backend && source venv/bin/activate
python manage.py migrate --noinput
python manage.py runserver 0.0.0.0:8000
```

Терминал 2 — фронтенд:

```bash
cd frontend
npm run dev
```

---

## 4. Частые задачи

### Сбросить БД (dev)

```bash
cd backend && source venv/bin/activate
PGPASSWORD=ithaki dropdb -h localhost -U ithaki ithaki
PGPASSWORD=ithaki createdb -h localhost -U ithaki ithaki
python manage.py migrate --noinput
```

### Docker-вариант — сброс

```bash
docker compose down -v   # удалить тома (данные потеряются)
docker compose up -d
```

---

## 5. Важно

- **Никогда** не коммитьте `backend/.env` с реальными секретами в git.
- Пароль суперпользователя выше — только для локальной разработки.
- E-mail в dev выводится в консоль Django (console backend). Для реальной отправки задайте SMTP в `.env`.