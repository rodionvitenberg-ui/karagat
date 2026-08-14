# Карта проекта

> **Цель:** Документ описывает текущее состояние monorepo при ребрендинге шаблона сайта ресторана **Ballena (Los Cabos)** в сайт отеля **«Карагат» (Каракол, Кыргызстан)**. Используется как справочник при реализации роадмапа (`REBRANDING_ROADMAP.md`).
>
> **Статус (08.2026):** применён брендинг-слой — i18n-каркас (en/ru/ky, `/[locale]`), конфиг `site.ts` на «Карагат», страница `/rooms` (RoomCollection на базе `.block-menu`), удалены `/menu` и `/events`, оболочка и главная переведены на отельный контент. **Админка Next.js собрана (Этап 9):** CSRF решён (`/api/hotel/csrf-token` + `X-CSRFToken`), QA-тесты авторизации (8) проходят, sidebar с выходом, `QA-CHECKLIST.md` актуализирован. Остались: браузерное QA страниц панели, ассеты (Этап 8) и прод-деплой Nginx. См. чекбоксы в `REBRANDING_ROADMAP.md`.

---

## 1. Общая архитектура

Классический monorepo из двух сред:

```
ithaki (Copy)/
├── frontend/          # Next.js 16 + TypeScript + Tailwind + GSAP/Lenis/Swiper
├── backend/           # Django 6 + Django REST Framework + PostgreSQL (+Redis опц.)
├── docker-compose.yml # PostgreSQL 17 + Redis 7 (для локальной разработки)
├── CLAUDE.md          # Конвенции сборки и архитектуры
└── AGENTS.md          # Правила агента
```

| Слой | Технологии | Назначение |
|---|---|---|
| **frontend/** | Next.js 16.3, React 19, TypeScript, GSAP, Lenis, Swiper | Витрина сайта (страницы, анимации, формы). |
| **backend/** | Django 6.0, DRF 3.17, PostgreSQL | API: каталог, брони, переводы, email-шаблоны; Django admin. |
| **docker-compose.yml** | PostgreSQL 17, Redis 7 | Инфраструктура локальной разработки. |

---

## 2. Брендовый слой: состояние «Карагат»

| Параметр | Состояние |
|---|---|
| Название | Отель «Карагат», Каракол, Кыргызстан (`site.ts`) |
| Каталог | **Комнаты / ROOMS** (`[locale]/rooms/page.tsx` + `rooms.ts` + `RoomCollection.tsx`) |
| События | `/events` — удалён |
| Меню | `/menu` — удалён |
| Бронь | `/book` — пока ресторанная форма (Этап 4 роадмапа) |
| Логотип/ассеты | Плейсхолдеры Ballena до Этапа 8 |
| Языки фронта | **EN / RU / KY** (`next-intl`, роутинг `/[locale]`) |
| Админка | **Next.js-админка готова** (`app/(admin)`): 8 страниц, sidebar (active + logout), CSRF, тесты 8/8; осталось браузерное QA и прод-деплой |

---

## 3. Фронтенд — структура и назначение файлов

### 3.1 Страницы (`frontend/src/app/[locale]/`)

| Путь | Файл | Состояние |
|---|---|---|
| `/` | `page.tsx` | Главная — отельный контент (из `content/home.ts`) |
| `/rooms` | `rooms/page.tsx` | **Новая страница комнат** (hero + RoomCollection + CTA) |
| `/about` | `about/page.tsx` | Metadata отельная; HTML-контент ещё ресторанный (Этап 6) |
| `/book` | `book/page.tsx` | Metadata отельная; форма брони пока ресторанная (Этап 4) |
| `/gallery` | `gallery/page.tsx` | Metadata отельная; HTML-контент ещё ресторанный (Этап 6) |
| `/location` | `location/page.tsx` | Metadata отельная; HTML-контент ещё ресторанный (Этап 6) |
| ~~`/menu`~~ | удалён | Заменён на `/rooms` |
| ~~`/events`~~ | удалён | Удалён полностью |

### 3.2 Контент (`frontend/content/`)

| Файл | Назначение | Состояние |
|---|---|---|
| `site.ts` | Глобальные данные: имя, nav, ссылки, телефон, адрес, часы | Переписан под «Карагат» (nav без events, Menu→Rooms) |
| `home.ts` | Главная — harvested HTML | Отельный контент (hero «Горы. Озеро.», Rooms, слайдер номеров, контакты Каракол) |
| `rooms.ts` | **Новый** — данные комнат (4 типа, цены в KGS) | Создан; используется RoomCollection и `/rooms` |
| ~~`menu.ts`~~ | Страница меню | Удалён |
| ~~`events.ts`~~ | Страница событий | Удалён |
| `gallery.ts`, `about.ts`, `location.ts` | Соответствующие страницы | HTML-тексты ещё ресторанные (Этап 6) |
| `book.ts` | Данные формы брони (timeSlots, guests, occasion) | Ресторанный; переработка — Этап 4 |
| `pages/*.html` | Зеркала harvested-разметки | Обновлять синхронно с `.ts`; menu/events зеркала удалены |

> **Важно:** `PageContent.tsx` рендерит `html`-строки ВНЕ React-дерева (через `innerHTML`), поэтому все тексты живут в строковых константах `content/*.ts`. Для i18n это ключевая проблема: либо разбивать HTML на блоки с ключами, либо вводить генерацию HTML по словарям.

### 3.3 Компоненты (`frontend/src/components/`)

| Файл | Назначение | Зоны правок |
|---|---|---|
| `shell/Header.tsx` | Шапка + мега-меню (кнопка BOOK NOW, логотип, nav, соцсети, декор) | Кнопка Book Now → «Забронировать»; логотип Ballena → Карагат; nav: Menu→Rooms, удалить Events; тексты «a reflection between / sea and desert» |
| `shell/Footer.tsx` | Футер (навигация, форма подписки, copyright) | Nav без Events; убрать Gift Cards / Grupo Hunan; переписать тексты; copyright |
| `shell/Preloader.tsx` | Прелоадер (лого + фразы) | Логотип и фразы под отель |
| `shell/SiteShell.tsx` | Композиция оболочки | Без изменений (структурно) |
| `book/BookForm.tsx` | Клиентская форма брони (UI-only, без бэкенда) | **Полная переработка**: check-in/out, тип номера, гости, контакты; POST на бэкенд |
| `book/BookPage.tsx` | Композиция страницы брони | Переосмыслить: часы → цены/условия, адрес → Каракол |
| `PageContent.tsx` | Рендер harvested HTML + перехват внутренних ссылок | `INTERNAL` уже обновлён: `/rooms` есть, `/menu` и `/events` убраны |

### 3.4 Анимация и стили

| Папка | Назначение |
|---|---|
| `frontend/src/motion/` | GSAP-анимации, Lenis-провайдер, транзиции страниц, инициализация блоков |
| `frontend/src/styles/` | CSS по блокам (`blocks/*.css`) и оболочке (`shell/*.css`) |
| `frontend/src/styles/main.css` | Глобальные стили (экспортируется в `app/globals.css`) |

Визуал сохраняется: дизайн-система Paisana (цвета, типографика, блоки) остаётся без изменений. Меняются только тексты, медиа, маршруты и контентная логика.

---

## 4. Бэкенд — структура и назначение

```
backend/
├── manage.py
├── requirements.txt       # Django 6, DRF, psycopg, cors, dotenv
├── .env                   # Переменные окружения
├── config/                # settings.py, urls.py, wsgi/asgi
├── core/                  # Доменные модели (DOMAIN LAYER)
│   ├── models.py          # MenuCategory, MenuItem, Booking, EmailTemplate, Translation
│   ├── admin.py           # Регистрация моделей в Django admin
│   └── services.py        # send_booking_notifications(...)
└── api/                   # REST API (DRF)
    ├── views.py           # ViewSet'ы + public BookingCreateView
    ├── serializers.py     # Сериализаторы
    └── urls.py            # Маршруты: /api/menu, /api/bookings, /api/translations, ...
```

### 4.1 Текущие модели (`backend/core/models.py`)

| Модель | Поля | Назначение | Решение |
|---|---|---|---|
| `MenuCategory` | name_en/el, subtitle, hours, sort | Категории меню (Dinner/Lunch...) | **Заменить на типы номеров** (RoomType) |
| `MenuItem` | category FK, name_en/el, desc, price | Блюда меню | **Заменить на комнаты** (Room) |
| `Booking` | имя, email, phone, date, time, guests, occasion, notes, status | Заявка на столик | **Переработать под бронь номера**: check_in, check_out, room, guests, nights, discount_amount, total_price |
| `EmailTemplate` | subject_en/el, body_en/el | Шаблоны писем (гость/владелец) | Расширить языки на ru/ky; контент под отель |
| `Translation` | key, section, value_en, value_el | Редактируемые строки в БД | **Расширить**: `value_en`, `value_ru`, `value_ky` |

> ⚠️ Существующие языковые поля — **EN/EL (греческий)**. Для Кыргызстана целевые языки — **EN/RU/KY**. Модели и сериализаторы требуют миграции.

### 4.2 Текущий API (`backend/api/`)

| Эндпоинт | Методы | Доступ | Назначение |
|---|---|---|---|
| `/api/menu` | GET | Public | Каталог меню |
| `/api/bookings` | CRUD | Auth | Управление бронями (админ) |
| `/api/bookings/create` | POST | Public | Форма сайта |
| `/api/email-templates` | CRUD | Auth | Шаблоны писем |
| `/api/translations` | GET/CRUD | Public GET, Auth write | Словари/строки |

---

## 5. Оставшиеся зоны с артефактами Ballena (что ещё предстоит)

Брендинг-слой применён (Этапы 1–7 выполнены: i18n, бэкенд `rooms`, отельная форма брони,
контент на словарях через render-функции, медиа-реестр). В рантайме остались:

1. **Ассеты (плейсхолдеры до Этапа 8):** логотипы `Header`/`Preloader` (`/media/2026/02/logo-*`), footer `Group.svg`, `BALLENA-FINALS*.png`, favicon `cropped-favicon-*`, hero-видео/фото (`/media/2026/02/...`).
2. **Админка Next.js (Этап 9, статус):** каркас готов, **CSRF решён** (`/api/hotel/csrf-token` + `X-CSRFToken` на всех мутациях; login preflight), sidebar с подсветкой и «Выйти», обработка 401/403 → `/login`. **QA-тесты авторизации (8) проходят.** Осталось: ручное браузерное QA страниц панели и прод-деплой Nginx (`admin.karagat.kg`).
3. **Публичная бронь:** форма переведена на same-origin `/api` + CSRF (POST `/api/hotel/bookings/create`).
4. **Словари:** источник правды — БД (`Translation`), `messages/{ru,en,ky}.json` — деплой-снапшот (кнопки Импорт/Экспорт в `/translations`).
5. **Тесты админки:** `backend/rooms/tests/test_admin_auth.py` — 8 тестов (логин, 403 без сессии, CSRF-поведение).

---

## 6. Маршрутизация (актуальная)

### Сейчас (после ребрендинга)
```
/{locale}/ (home, отельный контент)
/{locale}/rooms   — новая страница комнат (RoomCollection)
/{locale}/gallery / location / about — metadata отельная, контент плейсхолдер
/{locale}/book    — ресторанная форма (Этап 4)
/menu, /events    — удалены
```

**Синхронизированные точки:**
- `frontend/content/site.ts` → `nav` (Home, Rooms, Gallery, Location, About) + `footerNav`
- `frontend/src/components/PageContent.tsx` → `INTERNAL` включает `/rooms`, исключает `/menu` и `/events`
- Ссылки `href="/menu"`, `href="/events"` в `content/*.ts` и `pages/*.html` удалены (только в `tmp/` архиве)
- `frontend/src/components/shell/Header.tsx` → `bookUrl: /book`

---

## 7. Смежные документы

| Документ | Назначение |
|---|---|
| `CLAUDE.md` | Команды сборки, конвенции (бэкенд-команды с `--noinput`, типы TS ↔ сериализаторы) |
| `frontend/docs/RUN.md` | Запуск фронтенда |
| `frontend/docs/ASSET-SWAP.md` | Замена ассетов |
| `frontend/docs/QA-CHECKLIST.md` | Чек-лист QA |
| `REBRANDING_ROADMAP.md` | **Роадмап ребрендинга (этот проект)** |

---

## 8. Ключевые технологические факты для планирования

1. **Контент = HTML-строки.** Нельзя просто прописать ключи внутри JSX — сначала нужно декомпозировать HTML-секции на управляемые блоки (React-компоненты или шаблонные функции), которые принимают переведённые строки.
2. **PageContent за пределами React.** Тексты из `content/*.ts` вставляются через `innerHTML`; анимации инициализируются через `initAllBlocks(mount)`.
3. **Бэкенд-модели ресторанные.** Потребуется новое Django-приложение (например, `rooms`/`hotel`) с моделями RoomType, Room, Discount, Booking (новой), а не переиспользование ресторанных `Menu*`.
4. **Языки: кириллица (RU/KY) + EN.** Нужны миграции моделей (value_ru, value_ky), словари next-intl (`messages/ru.json`, `en.json`, `ky.json`) и локаль `ky` (кыргызская).
5. **Админка Next.js — отдельная история.** Функции обсуждаются отдельно; в роадмапе выделен отдельный этап.
6. **Ассеты обновляются последними.** Сначала код/тексты/маршруты, потом медиа-файлы.