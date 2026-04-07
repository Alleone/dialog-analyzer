# Анализатор диалогов

Веб-приложение на русском языке для анализа коротких рабочих диалогов. Выявляет напряжённость, оценивает конструктивность и даёт рекомендации по улучшению коммуникации. Предназначено для HR-специалистов, руководителей и коучей.

## Стек технологий

- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS + shadcn/ui + Wouter (роутинг)
- **Backend**: Node.js + Express 5 + TypeScript (ESM)
- **База данных**: PostgreSQL + Drizzle ORM
- **Аутентификация**: JWT (jsonwebtoken) + bcryptjs
- **Монорепо**: pnpm workspaces
- **React Query**: TanStack Query v5 для управления состоянием и кешированием

## Функциональность

- Регистрация и вход пользователей (JWT, сессия восстанавливается после перезагрузки)
- Создание анализа: текстовый ввод диалога
- Загрузка аудиофайла (MP3, WAV, M4A, OGG, WebM)
- **Запись аудио с микрофона** прямо в браузере (до 90 секунд, с превью и возможностью повторной записи)
- Запуск mock-анализа и просмотр результатов: класс напряжённости, конструктивность (0–100), триггерные фразы, рекомендации
- Дашборд со статистикой и историей анализов
- Профиль пользователя
- Защищённые маршруты (редирект на /login без токена)
- Полностью русскоязычный интерфейс

## Архитектура

```
.
├── artifacts/
│   ├── api-server/              # Express API backend
│   │   └── src/
│   │       ├── routes/
│   │       │   ├── auth.ts      # Регистрация, вход, /me, выход
│   │       │   ├── analyses.ts  # CRUD анализов + статистика
│   │       │   └── uploads.ts   # Загрузка аудиофайлов (multer)
│   │       ├── services/
│   │       │   └── analyzer/
│   │       │       ├── base.ts          # AnalyzerService интерфейс
│   │       │       ├── mock-service.ts  # Детерминированный mock-анализ
│   │       │       ├── local-service.ts # Placeholder для локальных моделей
│   │       │       └── index.ts         # Выбор сервиса через ANALYZER_SERVICE
│   │       └── lib/auth.ts      # JWT middleware
│   └── dialog-analyzer/         # React frontend
│       └── src/
│           ├── pages/
│           │   ├── Landing.tsx
│           │   ├── Login.tsx
│           │   ├── Register.tsx
│           │   ├── Dashboard.tsx
│           │   ├── NewAnalysis.tsx   # Создание анализа + аудио
│           │   ├── AnalysisDetail.tsx
│           │   └── Profile.tsx
│           ├── components/
│           │   ├── Layout.tsx        # Шапка, навигация (desktop + mobile)
│           │   ├── AudioRecorder.tsx # Запись с микрофона (MediaRecorder API)
│           │   └── ui/               # shadcn/ui компоненты
│           ├── contexts/
│           │   └── AuthContext.tsx   # JWT + восстановление сессии через /auth/me
│           └── lib/
│               └── auth.ts           # localStorage helpers
├── lib/
│   ├── api-spec/            # OpenAPI спецификация (источник истины)
│   ├── api-client-react/    # Сгенерированные React Query hooks
│   ├── api-zod/             # Сгенерированные Zod схемы
│   └── db/                  # Drizzle ORM схема и миграции
```

## Быстрый старт

### Зависимости

Проект использует **pnpm** и **Node.js**. Зависимости управляются через `package.json` файлы в каждом пакете монорепо — Python `requirements.txt` не используется.

```bash
# Установка всех зависимостей
pnpm install
```

### Настройка окружения

```bash
cp .env.example .env
# Заполните DATABASE_URL и SESSION_SECRET
```

### База данных

```bash
# Применить схему к PostgreSQL (создаёт таблицы)
pnpm --filter @workspace/db run push
```

### Запуск в режиме разработки

```bash
# API сервер (порт 8080)
pnpm --filter @workspace/api-server run dev

# Frontend (в другом терминале)
pnpm --filter @workspace/dialog-analyzer run dev
```

### Регенерация типов (после изменения OpenAPI spec)

```bash
pnpm --filter @workspace/api-spec run codegen
```

## API Endpoints

### Auth
| Метод | Путь | Описание |
|-------|------|----------|
| `POST` | `/api/auth/register` | Регистрация (name, email, phone, password) |
| `POST` | `/api/auth/login` | Вход (email, password) → JWT токен |
| `POST` | `/api/auth/logout` | Выход (клиентский) |
| `GET`  | `/api/auth/me` | Текущий пользователь (требует токен) |

### Analyses
| Метод | Путь | Описание |
|-------|------|----------|
| `GET`  | `/api/analyses` | Список анализов пользователя |
| `POST` | `/api/analyses` | Создать анализ (conversationType, rawText?) |
| `GET`  | `/api/analyses/stats` | Статистика пользователя |
| `GET`  | `/api/analyses/:id` | Детали анализа + результат |
| `POST` | `/api/analyses/:id/run-mock-analysis` | Запустить mock-анализ |

### Uploads
| Метод | Путь | Описание |
|-------|------|----------|
| `POST` | `/api/uploads/audio` | Загрузка аудиофайла (multipart/form-data) |

## Mock Analyzer

Текущая реализация использует `MockAnalyzerService` — детерминированный анализ без AI.

**Логика:**
- Обвинительные конструкции ("ты всегда", "это твоя вина", "ты не слушаешь") → `tensionClass: tense`
- Деэскалирующие фразы ("давай разберём", "понимаю твою точку зрения", "предлагаю") → `tensionClass: deescalating`
- Конструктивность (0–100) вычисляется по соотношению позитивных и деструктивных паттернов
- Рекомендации адаптированы под тип диалога (`professional_dispute` / `corrective_feedback`)

## Запись аудио с микрофона

Компонент `AudioRecorder` использует стандартный браузерный **MediaRecorder API** без внешних зависимостей.

### Поддерживаемые браузеры

| Браузер | Поддержка | Примечания |
|---------|-----------|------------|
| Chrome 49+ | ✅ Полная | Рекомендуется |
| Firefox 25+ | ✅ Полная | |
| Edge 79+ | ✅ Полная | |
| Safari 14.5+ | ✅ Полная | WebM/Opus |
| Safari < 14.5 | ⚠️ Нет | Показывается сообщение о несовместимости |
| iOS Safari 14.3+ | ✅ Частичная | Требуется HTTPS |
| iOS Safari < 14.3 | ⚠️ Нет | Graceful fallback |

### Поведение при ошибках

- **Браузер не поддерживает MediaRecorder** → статичное сообщение, загрузка файла работает как обычно
- **Отказ в разрешении микрофона** → чёткое сообщение на русском с инструкцией, приложение не падает
- **Небезопасный контекст (HTTP)** → фолбэк на загрузку файла

### Технические детали записи

- Формат: `audio/webm;codecs=opus` (приоритет), фолбэк на `audio/webm`
- Максимальная длина: 90 секунд (автостоп)
- Результат: стандартный объект `File` — готов к отправке в любой backend pipeline
- Записанный файл совместим с будущей интеграцией faster-whisper / Silero VAD

## Подключение локальных AI-моделей

Архитектура подготовлена для замены mock-анализа реальными моделями:

1. Реализуйте `LocalInferenceService` в `artifacts/api-server/src/services/analyzer/local-service.ts`
2. Подключите нужные компоненты:
   - **faster-whisper** — транскрипция аудио
   - **Silero VAD** — детекция голоса
   - **Hugging Face** — sentiment/emotion классификация
   - **sklearn/joblib** — мета-классификатор
   - **rules.json** — правила для паттернов
3. Укажите `ANALYZER_SERVICE=local` в `.env`
4. Пропишите пути к моделям (см. `.env.example`)

Записанное пользователем аудио сохраняется в `uploads/` в формате WebM и доступно для обработки пайплайном.

## Переменные окружения

| Переменная | Обязательна | Описание |
|-----------|-------------|----------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `SESSION_SECRET` | ✅ | Секрет для подписи JWT (минимум 32 символа) |
| `ANALYZER_SERVICE` | Нет | `mock` (по умолчанию) или `local` |
| `UPLOADS_DIR` | Нет | Путь для хранения аудиофайлов (по умолчанию `./uploads`) |
| `LOCAL_MODEL_BASE_PATH` | Только при `local` | Базовый путь к моделям |
| `HF_SENTIMENT_MODEL_PATH` | Только при `local` | Путь к sentiment-модели |
| `HF_EMOTION_MODEL_PATH` | Только при `local` | Путь к emotion-модели |
| `META_CLASSIFIER_PATH` | Только при `local` | Путь к `.joblib` классификатору |
| `RULES_JSON_PATH` | Только при `local` | Путь к файлу правил |
| `WHISPER_MODEL_PATH` | Только при `local` | Путь к faster-whisper модели |

## Публикация на GitHub

### Что включено в репозиторий
- Весь исходный код (frontend + backend + shared libs)
- OpenAPI спецификация
- Drizzle DB схема (без данных)
- Конфигурации TypeScript, Vite, Drizzle, pnpm

### Что исключено (.gitignore)
- `.env` — секреты (DATABASE_URL, SESSION_SECRET)
- `uploads/` — загруженные пользователями файлы
- `node_modules/` — зависимости (устанавливаются через `pnpm install`)
- `lib/api-client-react/src/generated/` и `lib/api-zod/src/generated/` — генерируются из OpenAPI spec
- `.replit-artifact/`, `.local/`, `.agents/`, `.replit` — Replit-специфичные файлы

### Шаги

```bash
# Убрать Replit-специфичные файлы из отслеживания (только один раз)
git rm --cached artifacts/api-server/.replit-artifact/artifact.toml
git rm --cached artifacts/dialog-analyzer/.replit-artifact/artifact.toml
git rm --cached artifacts/mockup-sandbox/.replit-artifact/artifact.toml

# Добавить остальные изменения и создать коммит
git add .
git commit -m "feat: dialog analyzer MVP"

# Публикация
git remote add origin https://github.com/<ваш-логин>/<repo-name>.git
git branch -M main
git push -u origin main
```

## Сущности базы данных

| Таблица | Поля |
|---------|------|
| `users` | id, email, phone, name, passwordHash, createdAt |
| `analysis_sessions` | id, userId, conversationType, rawText, transcriptText, audioPath, analysisStatus, createdAt |
| `analysis_results` | id, sessionId, tensionClass, constructivenessScore, triggerPhrases[], deescalatingPhrases[], recommendations[], rawJson |
