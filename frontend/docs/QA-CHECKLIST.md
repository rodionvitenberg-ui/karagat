# QA checklist — отель «Карагат» (Каракол)

> Актуализирован после ребрендинга. Негативные пункты из старого чек-листа
> (Ballena: `/menu`, `/events`, ресторанная форма) удалены, т.к. маршруты
> и контент заменены на отельные.

## Фронтенд — маршруты (HTTP 200)

- [x] `/` (главная — «Горы. Озеро. Гостеприимство»)
- [x] `/{locale}` для `ru`, `en`, `ky` (next-intl, `localePrefix: always`)
- [x] `/{locale}/rooms` — страница комнат (RoomCollection)
- [x] `/{locale}/about`, `/{locale}/gallery`, `/{locale}/location` — отельный контент
- [x] `/{locale}/book` — отельная форма брони (check-in/out, тип номера, гости)
- [x] `/menu` → 301 redirect на `/rooms` (и `/{locale}/menu` → `/{locale}/rooms`)

## Админка Next.js (Этап 9)

- [x] `/login` — без sidebar (структура `(admin)/(panel)`)
- [x] `/dashboard`, `/bookings`, `/room-types`, `/inventory`, `/discounts`,
      `/emails`, `/translations`, `/media` — все страницы в sidebar
- [x] Подсветка активного пункта sidebar (`is-active`)
- [x] Кнопка «Выйти» в sidebar (POST `/api/hotel/admin/logout` → `/login`)
- [x] CSRF: token выдаётся через `/api/hotel/csrf-token`, прикладывается
      как `X-CSRFToken` ко всем небезопасным запросам (admin + публичная бронь)
- [x] 401/403 → редирект на `/login`
- [x] Медиа-загрузка (multipart) — форма + реестр

## Бэкенд — тесты авторизации

- [x] `rooms.tests.test_admin_auth` (8 тестов):
  - логин суперпользователя (с CSRF), отказ неверных кредов/не-суперпользователя
  - CSRF endpoint ставит cookie и токен
  - мутация без CSRF → 403, с CSRF → 201
  - админ-эндпоинты: аноним/обычный юзер → 403
- [x] Прогон: `cd backend && source venv/bin/activate && python manage.py test`

## Ручная проверка в браузере (рекомендуется)

- [ ] Логин админ (`/login`) → `/dashboard`
- [ ] CRUD на каждой из 8 страниц панели
- [ ] Загрузка файла в `/media` (jpg/png/video ≤ 25 МБ)
- [ ] Синхронизация словарей (Импорт / Экспорт) в `/translations`
- [ ] Публичная форма `/book` → создание брони (POST `/api/hotel/bookings/create`)
- [ ] Мобильная адаптация админки (sidebar на ≤900px)
- [ ] Смена языков RU/EN/KY на витрине

## Известные осознанные отличия

- Cloudinary/GTM/Google Ads отсутствуют (старый стек удалён)
- Письма идут в консоль (`EMAIL_BACKEND=console`) до настройки SMTP
- Ассеты владельца отеля ещё не заменены (плейсхолдеры до Этапа 8)