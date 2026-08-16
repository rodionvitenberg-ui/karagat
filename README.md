# Karagat Hotel — Каракол, Кыргызстан

Сайт отеля «Карагат» в Караколе: визитка, номера, конференс-пространство и бронирование. Тёплое гостеприимство у Тянь-Шаня, в горах и у Иссык-Куля.

## Стек

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS, next-intl (ru/en)
- **Backend:** Django + DRF + PostgreSQL
- **Прокси/деплой:** nginx + docker-compose

## Структура

- `frontend/` — сайт-визитка и бронирование; контент управляется из `frontend/content/` (медиа-реестр `context.ts`)
- `backend/` — Django API: брони, номера, администрация
- `deploy/` — скрипты деплоя
- `docs/`, `CONTEXT.md`, `PROJECT_MAP.md`, `REBRANDING_ROADMAP.md` — документация проекта

## Возможности

- Каталог номеров: Стандартный, Улучшенный, Люкс, Семейный
- Конференс-пространство для встреч и мероприятий
- Бронирование номеров
- Завтрак «Карагата» — принцип «без меню», кухня адаптируется под гостя
- Локализация ru/en

## Запуск (dev)

```bash
# backend
cd backend && python manage.py migrate --noinput && python manage.py runserver

# frontend
cd frontend && npm install && npm run dev