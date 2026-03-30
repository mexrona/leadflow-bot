# Telegram Sales Funnel Bot (Telegraf)

MVP-бот для агентства/фрилансера: собирает заявку клиента, квалифицирует лид, сохраняет черновик в PostgreSQL и отправляет итог менеджеру в Telegram.

## Что реализовано

- FSM основного сценария:
  - вход в бот -> выбор режима (кнопки или свободный текст)
  - выбор услуги / AI-классификация намерения
  - сбор анкеты: описание, уточнения, бюджет (опционально), сроки, материалы (опционально), контакт, имя
  - просмотр и подтверждение
  - отправка заявки менеджеру
  - возврат пользователя: продолжить текущую или начать новую
- Хранение состояний и данных в PostgreSQL (Prisma).
- Бизнес-данные хранятся в БД:
  - каталог услуг
  - список мастеров
  - правила назначения мастера (через `Service.defaultMasterId`)
- Токен и manager chat id берутся из `.env`.

## Карта FSM (в коде)

Основные состояния в `src/index.js` (`STATE`):

- `CHOOSE_MODE`
- `AI_INTENT`
- `SERVICE_SELECT`
- `COLLECT_TASK_DESCRIPTION`
- `QUALIFY_QUESTION_1`
- `QUALIFY_QUESTION_2`
- `COLLECT_BUDGET`
- `COLLECT_TIMELINE`
- `COLLECT_MATERIALS`
- `COLLECT_CONTACT`
- `COLLECT_NAME`
- `REVIEW_CONFIRM`

## Какие данные хранятся и где

Все хранится в PostgreSQL через Prisma:

- Таблицы `users`, `sessions`, `leads`, `lead_events`
- Таблицы справочников `services` и `masters` (каталог услуг + мастера)
- Статус прохождения воронки хранится в `sessions.fsm_state`

## Интеграции

- Реально подключено:
  - Telegram Bot API (через `telegraf`)
  - уведомление менеджеру в Telegram (`MANAGER_CHAT_ID`)
- AI часть в MVP:
  - OpenAI (`gpt-4o-mini`) в шаге `AI_INTENT` (свободный ввод)
  - typing indicator перед LLM-ответом
  - fallback на локальную эвристику при недоступности API
  - генерация summary для менеджера (`buildManagerSummary`)

## Команды и управление

- `/start` — старт/меню
- `/new` — новая заявка
- `/continue` — продолжить черновик
- `/cancel` или кнопка `Отменить` — вернуться в меню

## Инструкция запуска

1. Установить зависимости:
   - `npm install`
2. Создать `.env` из примера:
   - скопировать `.env.example` -> `.env`
3. Заполнить переменные:
   - `BOT_TOKEN` — токен Telegram-бота
   - `MANAGER_CHAT_ID` — chat id менеджера для уведомлений
   - `MANAGER_USER_IDS` — (опционально) список Telegram user id через запятую, кому разрешены `/stats` и manager-кнопки
   - `OPENAI_API_KEY` — API ключ OpenAI
   - `DATABASE_URL` — строка подключения к PostgreSQL (Prisma)
   - (опционально) `AUTO_DB_CREATE=true` — при старте выполнить `prisma db push` + seed
4. Подготовить БД:
   - `npm run db:bootstrap` (создаёт таблицы и заполняет `services`/`masters`)
5. Запустить бота:
   - `npm run start`
5. Для разработки (автоперезапуск):
   - `npm run dev`

После запуска откройте бота в Telegram и нажмите `/start`.

