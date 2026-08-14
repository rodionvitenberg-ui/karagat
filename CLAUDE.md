# Hardware E-Commerce Platform — структура проекта

**Важно:** с Фазы 0 проект — монорепо с двумя изолированными окружениями:

- `./frontend/` — Next.js. Веб-витрина (сайт) + будущая кастомная админка `/admin`.
- `./backend/` — Django REST API. Каталог, инвентарь, пользователи, заказы, меню, брони, тексты (переводы), e-mail шаблоны. PostgreSQL — основная БД, Redis — кэш (опционально).

## 💻 Команды разработки (Backend)

> **КРИТИЧНО:** все команды бэкенда выполняются из `./backend` c активацией venv:
> `cd backend && source venv/bin/activate && <command>`
> К миграциям и shell-командам всегда добавляйте `--noinput`.

- **Сервер:** `python manage.py runserver 0.0.0.0:8000`
- **Миграции:** `python manage.py makemigrations --noinput`
- **Применить миграции:** `python manage.py migrate --noinput`
- **Суперпользователь:** `python manage.py createsuperuser --noinput` (задайте env `DJANGO_SUPERUSER_*`)
- **Проверка:** `python manage.py check`

## 💻 Команды разработки (Frontend)

> **КРИТИЧНО:** все команды фронтенда выполняются из `./frontend` через `npm`.

- **Установка зависимостей:** `npm install <package>`
- **Dev-сервер:** `npm run dev`
- **Сборка:** `npm run build`

## 💻 Инфраструктура

- `docker compose up -d` — PostgreSQL (порт 5433) + Redis (6379). Инструкции: `frontend/docs/RUN.md`.

## 📜 Конвенции домена

1. **Гибкие спецификации:** компьютерное железо требует гибких атрибутов (RAM vs GPU и т.п.) — не хардкодить спеки в прямые колонки БД; рассмотреть JSONB либо EAV-паттерны.
2. **Синхронизация типов:** любые изменения Django-сериализаторов **немедленно** отражать в TypeScript-интерфейсах `./frontend/`.
3. **Двуязычность:** сайт локализуется на EN + EL (next-intl). Контент-строки хранят пары `*_en` / `*_el`; «Тексты» редактируются через API `/api/translations/`.

## ✅ Текущее состояние (Фаза 0 — завершена)

- Next.js перемещён в `frontend/`; корень чистый.
- Backend: Django 6 + DRF, модели Menu/Booking/EmailTemplate/Translation, эндпоинты `/api/*`, PostgreSQL настроен, миграции применены, суперпользователь создан (dev).
- `docker-compose.yml` и `frontend/docs/RUN.md` — для запуска.
