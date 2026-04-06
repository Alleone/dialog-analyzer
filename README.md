# Анализатор диалогов

Веб-приложение для анализа коротких рабочих диалогов на русском языке. Выявляет напряжённость, оценивает конструктивность и даёт рекомендации по улучшению коммуникации.

## Стек технологий

- **Frontend**: React + Vite + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Node.js + Express 5 + TypeScript
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: JWT (jsonwebtoken) + bcryptjs
- **Monorepo**: pnpm workspaces

## Архитектура

```
.
├── artifacts/
│   ├── api-server/          # Express API backend
│   │   └── src/
│   │       ├── routes/      # API route handlers
│   │       ├── services/
│   │       │   └── analyzer/
│   │       │       ├── base.ts          # AnalyzerService interface
│   │       │       ├── mock-service.ts  # Детерминированный mock-анализ
│   │       │       └── local-service.ts # Placeholder для локальных моделей
│   │       └── lib/auth.ts  # JWT middleware
│   └── dialog-analyzer/     # React frontend
│       └── src/
│           ├── pages/       # Landing, Login, Register, Dashboard, NewAnalysis, AnalysisDetail, Profile
│           ├── contexts/    # AuthContext
│           └── components/  # Layout, UI components
├── lib/
│   ├── api-spec/            # OpenAPI spec (источник истины)
│   ├── api-client-react/    # Сгенерированные React Query hooks
│   ├── api-zod/             # Сгенерированные Zod схемы
│   └── db/                  # Drizzle ORM схема
```

## Быстрый старт

### 1. Установка зависимостей

```bash
pnpm install
```

### 2. Настройка переменных окружения

```bash
cp .env.example .env
# Заполните DATABASE_URL и SESSION_SECRET в .env
```

### 3. Создание базы данных

```bash
pnpm --filter @workspace/db run push
```

### 4. Запуск в режиме разработки

```bash
# API сервер
pnpm --filter @workspace/api-server run dev

# Frontend (в другом терминале)
pnpm --filter @workspace/dialog-analyzer run dev
```

### 5. Регенерация типов (после изменения OpenAPI spec)

```bash
pnpm --filter @workspace/api-spec run codegen
```

## API Endpoints

### Auth
- `POST /api/auth/register` — регистрация (email, phone, password, name)
- `POST /api/auth/login` — вход (email, password)
- `POST /api/auth/logout` — выход
- `GET /api/auth/me` — текущий пользователь

### Analyses
- `GET /api/analyses` — список анализов пользователя
- `POST /api/analyses` — создать новый анализ
- `GET /api/analyses/:id` — детали анализа
- `POST /api/analyses/:id/run-mock-analysis` — запустить mock-анализ
- `GET /api/analyses/stats` — статистика пользователя

### Uploads
- `POST /api/uploads/audio` — загрузка аудиофайла

## Mock Analyzer

Текущая реализация использует `MockAnalyzerService` — детерминированный анализ без AI.

**Логика mock-анализа:**
- Если текст содержит обвинительные конструкции ("ты всегда", "это твоя вина") → `tension_class: tense`
- Если текст содержит деэскалирующие фразы ("давай разберём", "понимаю твою точку зрения") → `tension_class: deescalating`
- Конструктивность (0-100) зависит от соотношения конструктивных/деструктивных паттернов

### Подключение локальных моделей

Для подключения реальных AI-моделей:

1. Реализуйте `LocalInferenceService` в `artifacts/api-server/src/services/analyzer/local-service.ts`
2. Подключите:
   - faster-whisper (ASR)
   - Silero VAD
   - Hugging Face sentiment/emotion модели
   - sklearn/joblib meta-classifier
   - rules из JSON
3. Установите `ANALYZER_SERVICE=local` в `.env`

Все пути к моделям настраиваются через переменные окружения (см. `.env.example`).

## Публикация на GitHub

### Подготовка репозитория

Файлы готовы к публикации:
- ✅ `.gitignore` — исключает secrets, uploads, node_modules, generated files
- ✅ `.env.example` — placeholder переменные без секретов
- ✅ `README.md` — этот файл

### Шаги для публикации

```bash
# 1. Создайте репозиторий на https://github.com/Alleone

# 2. Инициализируйте git (если ещё не сделано)
git init

# 3. Добавьте файлы
git add .
git commit -m "feat: initial dialog analyzer MVP"

# 4. Добавьте remote и запушьте
git remote add origin https://github.com/Alleone/<repo-name>.git
git branch -M main
git push -u origin main
```

### Что безопасно публиковать

- Весь исходный код
- OpenAPI спецификация
- DB схема (без данных)
- Конфигурации Drizzle, Vite, TypeScript

### Что НЕ публиковать (уже в .gitignore)

- `.env` (содержит DATABASE_URL, SESSION_SECRET)
- `uploads/` (загруженные файлы пользователей)
- `node_modules/`
- Сгенерированные файлы codegen

## Entities

- **User** — пользователь (email, phone, name, passwordHash)
- **AnalysisSession** — сессия анализа (conversationType, rawText, audioPath, analysisStatus)
- **AnalysisResult** — результат анализа (tensionClass, constructivenessScore, triggerPhrases, deescalatingPhrases, recommendations)
