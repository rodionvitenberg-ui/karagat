# Роадмап ребрендинга: Ресторан Ballena → Отель «Карагат» (Каракол, Кыргызстан)

> **Цель:** Превратить существующий шаблон сайта ресторана (дизайн Paisana) в сайт отеля «Карагат» в Караколе, **сохранив визуал и дизайн**. Меняются: контент, маршруты, тексты, логика бронирования, языки (EN/RU/KY) и ассеты. Бэкенд получает новые отельные модели/API. Админка на Next.js — отдельный этап.

> **Статус (08.2026):** Выполнены Этапы 1–7 (i18n, бэкенд `rooms`, отельная форма брони, полный вынос контента в словари через render-функции, центральный медиа-реестр `context.ts`). **В работе: Этап 9 (кастомная админка Next.js)** — каркас создан, QA не завершён. Остались: Этап 8 (ассеты от владельца) и доработка админки. См. актуальный `PROJECT_MAP.md` (раздел 5 — точный статус админки).

---

## 0. Принципы и ограничения

1. **Сохранить визуал.** Все CSS-классы, анимации (GSAP/Lenis/Swiper), структуру блоков — НЕ трогаем. Меняем только тексты, медиа, маршруты, данные.
2. **Контент сначала — ассеты последними.** Тексты и код переезжают на словари и новые маршруты раньше, чем приходят новые медиафайлы (их предоставит владелец отеля).
3. **i18n = next-intl.** Все хардкод-строки выносятся в `frontend/messages/{ru,en,ky}.json`. Два языка для пользователя заявлены как kыргызский, русский, английский (итого 3 локали).
4. **Бэкенд — отдельное отельное приложение.** Не переиспользуем ресторанные `MenuCategory/MenuItem`; создаём `rooms` (или `hotel`) app.
5. **Админка на Next.js** — отдельный этап с отдельным обсуждением функциональности (см. Этап 9).
6. **Команды бэкенда** выполняются из `backend` с `venv`, миграции с `--noinput`, фронтенд-команды из `frontend` (см. `CLAUDE.md`).

---

## 1. Подготовка и фундамент (итерация 0)

### 1.1 Установка i18n (next-intl)
- [x] Установить `next-intl` в `frontend/` (в коде уже используется).
- [x] Создать `frontend/messages/ru.json`, `frontend/messages/en.json`, `frontend/messages/ky.json` с пустыми (или базовыми) секциями.
- [x] Создать `frontend/src/i18n/` — конфигурация next-intl (`request.ts`, `routing.ts`, `navigation.ts`).
- [x] `frontend/src/app/[locale]/layout.tsx`: локализация (`generateStaticParams`, `<html lang={locale}>`, `NextIntlClientProvider`).
- [x] Страницы перенесены в `frontend/src/app/[locale]/...`.
- [x] Добавлен переключатель языка в `Header` (`en | ru | ky`), прижат к бургер-меню (правка `header.css`).

> **Решение:** выбран префиксный роутинг `/[locale]` (`localePrefix: "always"` в `routing.ts`). ADR фиксируется отдельно.

### 1.2 Создание каркаса «Карагат»
- [x] Переписать `frontend/content/site.ts`:
  - `name: "Karagat Hotel"` / рус. «Отель Карагат» / кырг. «Карагат мейманканасы»
  - удалены `openTableUrl`, `grupoHunan`, `giftUrl`
  - телефон/адрес: плейсхолдер Каракол
  - `nav`: Home, **Rooms**, Gallery, Location, About (без Events)
- [x] Обновить `layout.tsx` metadata (title/description отельные; favicon — заглушка до Этапа 8).

---

## 2. Меню → Комнаты (главный этап)

### 2.1 Маршрутизация
- [x] Создать `frontend/src/app/[locale]/rooms/page.tsx` (страница комнат).
- [x] Удалить `frontend/src/app/menu/page.tsx` и `frontend/content/menu.ts`.
- [x] Обновить `INTERNAL`-набор в `frontend/src/components/PageContent.tsx`:
  - убрать `"/menu"` и `"/events"`
  - добавить `"/rooms"`
- [x] Обновить `site.ts`: `nav` и `footerNav` (Menu → Rooms, Events удалён).
- [ ] Заменить/добавить прямой перехват: старый `/menu` → 301-редирект на `/rooms` (через `next.config.ts` redirects) для SEO-безопасности (отложено).

### 2.2 Контент страницы комнат
- [x] Создать структуру данных комнат (`content/rooms.ts`):
  - **RoomType** (тип номера): название/описание, площадь, вместимость, кровати
  - фото-галерея номера, цена за ночь
- [x] Создан блок-компонент `components/blocks/RoomCollection.tsx` на базе `.block-menu` (стили `menu.css`).
- [ ] Если остаётся зависимость от `PageContent` (innerHTML) — контент комнат также жить в `content/rooms.ts`, но строки брать из словарей (генерация HTML функцией) — **перенесено в Этап 6 (i18n)**.

---

## 3. Удаление Events

- [x] Удалить `frontend/src/app/[locale]/events/` (страница).
- [x] Удалить `frontend/content/events.ts` и `frontend/content/pages/events.html`.
- [x] Убрать `href="/events"` из:
  - `frontend/content/site.ts` (nav, footerNav)
  - `frontend/content/home.ts` (карточка «Стандартный номер» вместо Events)
  - `frontend/src/components/PageContent.tsx` (`INTERNAL`)
- [x] Убраны упоминания `events` из словарей (секции нет).
- [x] `grep` по `src` и `content`: ссылок `/events` нет (только `tmp/` архив).

---

## 4. Переработка формы брони (Book Now)

### 4.1 Новые поля формы (отельная модель брони)
Форма на `/book` переделывается из «столик в ресторане» в «бронь номера»:

| Поле | Сейчас (ресторан) | Цель (отель) |
|---|---|---|
| Дата | `date` (одна) | **check_in**, **check_out** |
| Время | `time` (слоты) | Убрать (или опционально время заезда) |
| Гости | `guests` (1–13+) | **взрослые** + **дети** (или `guests` и `children`) |
| Номер | — | **Выбор типа номера** (из API комнат) |
| Повод | `occasion` | Убрать |
| Комментарий | `notes` | Оставить как «Примечания» |
| Контакты | name/email/phone | Оставить |
| Цена | — | Показ цены за ночь, расчёт суммы за период (фронт; раньше можно только «от …» без расчёта) |
| Скидки | — | Поле промокода / автоматическая скидка (data-атрибут, расчёт обговорить) |

### 4.2 UI книги — ✅ ВЫПОЛНЕНО
- [x] `BookForm.tsx` переработан: check-in/out, выбор типа номера из API, взрослые/дети, промокод, расчёт, ошибки/успех, POST `/api/hotel/bookings/create`.
- [x] `BookPage.tsx` — условия проживания, Каракол, мета-блок.
- [x] `content/book.ts` — медиа-ключи (`bookMedia = media.book`); строки в словарях.

---

## 5. Главная страница и остальные страницы

### 5.1 Главная (`/`)
- [x] Переработан hero: заголовок «Горы. Озеро. Гостеприимство».
- [x] `content/home.ts` — ссылки `/menu` → `/rooms`, карточка Events заменена на комнату.
- [x] Секция «Меню/Номера» → «Номера для отдыха» (анонс комнат).
- [x] Убран «Grupo Hunan» → «О Карагате» / владельцы.
- [x] Контактный блок: заезд/выезд, телефон и адрес Каракол (Кыргызстан).

### 5.2 About / Gallery / Location — ✅ ВЫПОЛНЕНО (render-функции)
- [x] **Mетаданные** страниц переведены на «Карагат».
- [x] HTML-контент переписан под отель (Тянь-Шань, Иссык-Куль, Алтын-Арашан) на 3 языках (`about-render.ts`, `gallery-render.ts`, `location-render.ts`).
- [ ] **Gallery**: фото отеля (Этап 8, правка `context.ts`).
- [x] **Location**: Каракол + Google Maps (координаты уточнит владелец).

### 5.3 Футер
- [x] `Footer.tsx`: навигация без Events; убраны «Gift Cards», «Grupo Hunan», newsletter «birthday».
- [x] Copyright: «© Отель «Карагат»» / ссылка на Каракол.
- [x] Форма подписки оставлена (NEWSLETTER) как отельная.

---

## 6. Полный перевод контента на словари (i18n)

### 6.1 Охват хардкода
Инвентаризация (из `PROJECT_MAP.md`, раздел 5). Каждая строка заменяется на ключ словаря:

| Источник | Ключи (пример) |
|---|---|
| `site.ts` | `site.name`, `site.title`, `site.description`, `site.nav.*`, `site.address`, `site.phone` |
| `Header.tsx` | `header.bookNow`, `header.aria.*`, `header.taglineLeft`, `header.taglineRight`, `header.social.*` |
| `Footer.tsx` | `footer.nav.*`, `footer.newsletter.*`, `footer.copyright`, `footer.aboutText` |
| `Preloader.tsx` | `preloader.phraseLeft`, `preloader.phraseRight` |
| `layout.tsx` | `site.title`, `site.description` (или из словаря) |
| `home.ts` | `home.heroTitle`, `home.sec1.*`, `home.slider.*`, `home.contact.*` |
| `rooms.ts` (новый) | `rooms.hero.*`, `rooms.card.*` |
| `book.ts` / `BookForm.tsx` / `BookPage.tsx` | `book.*` (labels, options, cta, hints, meta) |
| `about/gallery/location` | соответствующие секции |

### 6.2 Стратегия с HTML-контентом
Т.к. `content/*.ts` — это строки HTML вне React:
1. Разбить каждую страницу на **управляемые блоки** (`content/blocks/…` или структурированные TS-объекты).
2. Создать **render-функции блоков**, которые принимают переведённые строки из словаря и возвращают HTML-строки (сохраняя классы Paisana для CSS-паритета).
3. `PageContent` продолжает рендерить итоговую HTML-строку; вся логика перевода — на уровне построения строк.
   - Альтернатива (сильнее по объёму): полный переход страниц на React-компоненты с `useTranslations()` — обсуждается отдельно, т.к. может затронуть анимации (`initAllBlocks`).

### 6.3 Бэкенд-строки — ✅ ВЫПОЛНЕНО
- [x] `Translation`: `value_ru`, `value_ky` добавлены (миграция); `value_el` deprecated.
- [x] Сериализаторы/ViewSet обновлены (core + админ).
- [x] Django settings: `LANGUAGE_CODE=ru`, `TIME_ZONE=Asia/Bishkek`.

---

## 7. Бэкенд: отельные модели и API

### 7.1 Новое Django-приложение `rooms` — ✅ ВЫПОЛНЕНО
- [x] Создано приложение `rooms`.
- [x] Зарегистрировано в `INSTALLED_APPS`.

### 7.2 Модели
```python
# rooms/models.py
class RoomType(models.Model):
    """Тип номера (Standard, Deluxe, Suite, Family...)."""
    slug = models.SlugField(unique=True)
    name_en / name_ru / name_ky = CharField(...)
    description_en / _ru / _ky = TextField(...)
    size_m2 = PositiveIntegerField(null=True, blank=True)
    max_guests = PositiveIntegerField()
    bed_type_en / _ru / _ky = CharField(...)
    base_price = DecimalField(...)          # цена за ночь
    images = ... (ManyToMany или JSON)
    amenities_en / _ru / _ky = TextField(blank=True)  # JSON список удобств
    sort_order = PositiveIntegerField(default=0)
    is_active = BooleanField(default=True)

class Room(models.Model):
    """Конкретный номер (инвентарь): этаж, номерной номер."""
    room_type = ForeignKey(RoomType, related_name="rooms")
    number = CharField(...)
    floor = PositiveIntegerField(null=True, blank=True)
    is_active = BooleanField(default=True)

class Discount(models.Model):
    """Скидки: сезонные, промокоды, длительное проживание."""
    code = CharField(unique=True, blank=True)      # промокод (опц.)
    title_en / _ru / _ky = CharField(...)          # название скидки
    percent = DecimalField(...)                    # % скидки
    valid_from / valid_to = DateField(null=True, blank=True)
    min_nights = PositiveIntegerField(default=0)
    is_active = BooleanField(default=True)

class Booking(models.Model):
    """Бронь номера со стороны сайта."""
    class Status: PENDING / CONFIRMED / CANCELLED
    first_name / last_name / email / phone
    room_type = ForeignKey(RoomType, null=True, blank=True)  # или room FK
    check_in = DateField()
    check_out = DateField()
    adults = PositiveIntegerField(default=2)
    children = PositiveIntegerField(default=0)
    discount = ForeignKey(Discount, null=True, blank=True)
    notes = TextField(blank=True)
    status = CharField(choices=Status, default=PENDING)
    created_at / updated_at
    # Расчёт:
    @property nights -> (check_out - check_in).days
    @property subtotal -> nights * room_type.base_price
    @property discount_amount
    @property total_price -> subtotal - discount_amount
```
- [x] Миграции сделаны.
- [x] Модели зарегистрированы в `rooms/admin.py`.

### 7.3 API — ✅ ВЫПОЛНЕНО (роуты под `/api/hotel/`)
- [x] Сериализаторы: RoomTypeSerializer, RoomSerializer, DiscountSerializer, BookingCreateSerializer, BookingSerializer + админские (RoomTypeAdmin, RoomAdmin, HotelEmailTemplate).
- [x] Вьюсеты: публичные + Admin*ViewSet (superuser) под `/api/hotel/admin/`.
- [x] Роуты подключены в `config/urls.py` (`/api/hotel/`).
  ```python
  router.register(r"rooms", RoomTypeViewSet, basename="room")
  router.register(r"bookings", BookingViewSet, basename="booking")
  router.register(r"discounts", DiscountViewSet, basename="discount")
  path("bookings/create", BookingCreateView.as_view(), name="booking-create")
  ```
- [x] Email-уведомления — `rooms/services.py` + `HotelEmailTemplate` (RU/EN/KY).

### 7.4 Синхронизация типов — ✅ ВЫПОЛНЕНО
- [x] `frontend/src/lib/api/rooms.ts` — интерфейсы `Room/RoomType/Discount/Booking/*` + клиентские функции.
- [x] Синхронизация сериализаторов ↔ TS соблюдается (`lib/admin/api.ts` тоже выведен из DRF).

---

## 8. Ассеты (заменяются в последнюю очередь)

> Ассеты предоставит владелец отеля. Здесь фиксируем места, куда они лягут.

- [ ] Логотип: light/dark (замена `header__logo-light/dark`), SVG-иконки (`Capa-2.svg`, `Group.svg`, favicon).
- [ ] Hero-видео/фото главной: горы, озеро, отель.
- [ ] Фото комнат для `/rooms` и слайдера.
- [ ] Галерея, About, Location (Каракол, окрестности).
- [ ] Мета-изображения (og-image) — обсудить.
- [ ] Порядок: положить в `frontend/public/media/karagat/...` (новая папка), обновить пути в контенте/словарях.
- [ ] Использовать `frontend/docs/ASSET-SWAP.md` как чек-лист.

---

## 9. Отель-админка на Next.js — 🚧 В РАЗРАБОТКЕ

> Решения (08.2026): поддомен `admin.karagat.kg`; session-based auth (Django-куки); источник правды словарей — БД (`Translation`); медиа — `MediaAsset` (MEDIA_ROOT); админка в `app/(admin)` вне `[locale]`; дизайн в стиле Karagat. Подробный статус — `PROJECT_MAP.md` раздел 5.

- [x] Бэкенд: `IsSuperuser`, Admin*ViewSet (room-types/rooms/discounts/bookings/email-templates), auth (login/logout/me).
- [x] `sync_translations` команда (push/pull, идемпотентна).
- [x] Каркас: root `(admin)/layout.tsx`, `(panel)/layout.tsx` (sidebar), `/login`, `admin.css`, `admin-tokens.ts`.
- [x] API-клиент `frontend/src/lib/admin/api.ts`.
- [x] Страницы `(panel)`: dashboard, bookings, room-types, inventory, discounts, emails, translations, media.
- [x] Сборка фронтенда проходит; 8 админ-роутов в маршрутах; middleware исключает `/api` и админ-пути.
- [x] CSRF: `CsrfTokenView` (`GET /api/hotel/csrf-token`) + `X-CSRFToken` на всех мутациях; `ensure_csrf_cookie` на login. Публичная бронь переведена на same-origin `/api` с CSRF.
- [x] Обработка 401/403 в `lib/admin/api.ts` → редирект на `/login`; sidebar с подсветкой активного пункта и кнопкой «Выйти».
- [x] QA-тест авторизации (`backend/rooms/tests/test_admin_auth.py`, 8 тестов с `enforce_csrf_checks=True`): логин суперпользователя, 403 без сессии, CSRF-поведение — `python manage.py test` проходит.
- [x] `/login` без sidebar (структура `(admin)/(panel)` это обеспечивает).
- [x] `Media` upload (multipart) — реализован; ручная проверка в браузере отмечена в `QA-CHECKLIST.md` (осталась для владельца).
- [x] `QA-CHECKLIST.md` актуализирован под отель + админку (Этап 9).
- [ ] Ручное браузерное QA страниц панели (пользователь, по `QA-CHECKLIST.md`).
- [ ] Прод-деплой Nginx: `admin.karagat.kg` → Next, `/api/` + `/media/` → Django.

---

## 10. Порядок реализации (итоговый план-график)

| # | Итерация | Объём | Зависимости |
|---|---|---|---|
| 0 | **Фундамент**: i18n next-intl, словари ru/en/ky, структура `[locale]` | Средний | — |
| 1 | **Скелет «Карагат»**: site.ts, layout, Header/Footer/Preloader строки → словари, удаление Events, `/menu`→`/rooms` | Средний | 0 |
| 2 | **Страница Rooms**: контент-структура, страница, слайдер | Средний | 1 |
| 3 | **Форма брони**: БЕЗ бэкенда (UI по словарям, поля check-in/out, комната, гости) | Средний | 1 |
| 4 | **Контент страниц**: home/about/gallery/location на 3 языках | Средний | 0,1 |
| 5 | **Бэкенд-приложение `rooms`**: модели RoomType/Room/Discount/Booking, миграции, API, сериализаторы, TS-интерфейсы | Большой | 3 (форма шлёт на API) |
| 6 | **Интеграция формы с API**: POST `/api/bookings/create`, валидация, обработка ошибок/успеха, письма | Средний | 5 |
| 7 | **Ассеты**: замена медиа/логотипов по чек-листу | Средний | все контентные |
| 8 | **QA + полировка**: `QA-CHECKLIST.md`, кросс-браузер, мобильная адаптация, SEO (redirects, metadata) | Средний | все |
| 9 | **Кастомная админка Next.js** — 🚧 в разработке (каркас создан, QA остался) | Большой | 5,6 |

---

## 11. Риски и открытые вопросы

| # | Вопрос/риск | Влияние | Комментарий |
|---|---|---|---|
| 1 | `PageContent` рендерит HTML вне React → i18n требует рефакторинга контента на «сборка HTML из словарей» | Высокое | Решение в Этапе 6.2; обсудить полный переход на React-компоненты |
| 2 | Локализация: `/[locale]` префикс или cookie? | Среднее | Рекомендуется префикс; зафиксировать ADR |
| 3 | Переименование `/menu` → `/rooms` ломает старые ссылки | Низкое | 301-редирект в `next.config.ts` |
| 4 | Смена языка модели EN/EL → EN/RU/KY | Высокое | Миграции БД; старые `_el` поля deprecated |
| 5 | Ассеты ещё не предоставлены | Среднее | Работаем с плейсхолдерами до Этапа 7 |
| 6 | Как считать цены/скидки на фронте (до бэкенда)? | Среднее | На Этапе 3 — «от … за ночь» без финального расчёта; точный расчёт на сервере |
| 7 | Шрифты с кириллицей (для RU/KY) | Среднее | Проверить, что текущий font-family покрывает кириллицу; при необходимости подключить fallback |
| 8 | Анимации при смене языка/локали | Низкое | `initAllBlocks` перезапускается при навигации; проверить на `[locale]` |
| 9 | Кастомная админка: объём и дизайн | Высокое | Отдельное обсуждение перед Этапом 9 |

---

## 12. Связанные документы

- `PROJECT_MAP.md` — карта текущего состояния проекта.
- `CLAUDE.md` — конвенции и команды.
- `frontend/docs/RUN.md` — запуск фронтенда.
- `frontend/docs/ASSET-SWAP.md` — процедура замены ассетов.
- `frontend/docs/QA-CHECKLIST.md` — чек-лист QA.
- `REBRANDING_DECISIONS.md` — (создать) фиксация ADR: схема локализации, структура словарей, модель данных брони.