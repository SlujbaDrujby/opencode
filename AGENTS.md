<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Enfance-Famille — проект (полный контекст для новых сессий)

> Обновляй этот файл по ходу развития проекта. Ниже — всё, что известно на август 2026.

## Суть проекта

Сайт о **правах детей и семей с детьми в регионе Maine-et-Loire (департамент 49), Франция**.

Миссия (слова пользователя): «Все о правах человека, ребенка и семей с детьми» — помочь каждому понять **«Какая помощь предусмотрена французским законом для твоей ситуации»**.

Основная аудитория: **беженцы** (в т.ч. украинцы, русскоязычные, арабоязычные, афганцы, эритрейцы/эфиопы, грузины, армяне, казахи, чеченцы, испано- и португалоязычные) + французские соцработники (читают французскую каноническую версию).

## Ключевой контент

1. **Règlement départemental Enfance-Famille 2025** (Maine-et-Loire) — главный документ. PDF у пользователя есть. Когда выйдет новая версия (2026?) — добавить, сделать diff версий.
2. **Переводы регламента на максимум языков** (~16). AI-перевод + ручная вычитка носителем (статусы ai_draft → in_review → published).
3. Позже: **регламенты других департаментов**, законы Франции (CASF, Code civil), **международные конвенции** (КПР ООН 1989, Европейская конвенция).
4. **ГЛАВНОЕ (для пользователя): интерактивные формы заявлений о помощи** для подачи в **MDS** (Maison Départementale de la Solidarité) — с генерацией PDF по нормам регламента, чек-листы pièces justificatives.

## Полный список хотелок пользователя (функционал)

- [x] Многоязычность (~16 языков, полный RTL)
- [x] 3D-элементы (react-three-fiber) — «очень хочу попробовать 3D из HTML»
- [x] Каркас Next.js + Docker + документация
- [ ] Пользовательские кабинеты (роли: гость/пользователь/переводчик/модератор/админ)
- [ ] Подписка на изменения законодательства (email + внутренние уведомления)
- [ ] Внутренний чат пользователей (SSE/Socket.io)
- [ ] **LLM-юрист** (RAG): отвечает по предоставленным источникам, с цитатами, на языке вопроса
- [ ] **Выбор «что показывать модели»**: панель источников в чате; 3 уровня доступа к контексту (public / restricted / private); режим strict_sources (антигаллюцинация — «не знаю», если нет в контексте)
- [ ] **Защищённое хранилище документов (Vault)**: envelope encryption (AES-256-GCM DEK + мастер-ключ KEK в /.secrets), MinIO приватный bucket, подписанные URL, ACL, журнал доступа (RGPD)
- [ ] **Конвертация PDF** (PDF→текст для индексации; HTML→PDF для экспорта)
- [ ] **Презентация дела «как в суде»**: слайды (факты-хронология → статьи с цитатами → доказательства из Vault → запрошенная помощь → аргументация → приложения), полный экран, навигация стрелками, экспорт в PDF
- [ ] Форум (категории, темы, посты, лайки, модерация)
- [ ] База документов: чтение на сайте, версии + diff, **проверка соответствия официальным источникам** (official_url + SHA-256 hash, cron-проверка, бейджи «Проверено/отличается»)
- [ ] **Реально рабочий мультиязычный поиск** (Meilisearch): фильтры по типу/региону/языку/органу/дате
- [ ] Главная: hero + лента «недавно изменённые законодательные документы»
- [ ] PWA → потом мобильное приложение (после адаптивного сайта)
- [ ] 2FA, FranceConnect — в роадмапе

## Решения по стеку (приняты, не переспрашивать)

| Решение | Выбор | Почему |
|---|---|---|
| Фреймворк | **Next.js 16** (App Router, React 19, TS) | React в тренде; Next — стандарт де-факто |
| БД | PostgreSQL 16 + pgvector | RAG-эмбеддинги |
| ORM | Drizzle | лёгкий, SQL-близкий |
| Auth | better-auth | роли, сессии, OAuth |
| Поиск | Meilisearch | мультиязычный, typo-tolerant, RTL |
| Realtime | SSE → Socket.io | чат, уведомления |
| Файлы | MinIO (S3) | приватный bucket |
| Очереди | Redis + BullMQ | переводы, эмбеддинги, уведомления |
| TLS/proxy | Caddy | авто-HTTPS |
| LLM | Mistral API (EU, GDPR-дружелюбный), fallback Anthropic/OpenAI | данные в ЕС |
| Хостинг | **Свой VPS (Docker Compose), в ЕС** | контроль + RGPD |
| Платформа | Адаптивный сайт → PWA → приложение | |

**Архитектура детально**: `ARCHITECTURE.md` (обязательно прочитать). Схема БД, Vault, RAG-пайплайн, PDF-презентации — там.

## Языки (16) — src/i18n/routing.ts

`fr` (канонический, default) · `ru` · `uk` · `ar` (RTL) · `fa` (RTL, фарси/дари) · `ps` (RTL, пушту) · `tg` (тигринья) · `am` (амхарский) · `en` · `tr` · `ka` (грузинский) · `hy` (армянский) · `kk` (казахский) · `ce` (чеченский) · `es` · `pt`.

- FR — канонический; юридические тексты ТОЛЬКО на FR; переводы помечены «перевод не имеет юридической силы»
- Шрифты: Noto Sans (latin/cyrillic/greek) + Arabic + Ethiopic + Georgian + Armenian (next/font), переключение по `html[lang]` в globals.css
- UI-строки: `src/messages/{locale}.json`; проверка полноты — `scripts/check-i18n.mjs` (ещё не написан!)

## Что уже сделано (август 2026)

1. **Скаффолд**: Next.js 16.3, React 19.2, Tailwind 4, TS strict, ESLint, Turbopack, `output: standalone`
2. **i18n**: next-intl 4, маршрутизация `/[locale]/`, middleware→proxy (`src/proxy.ts`), RTL для ar/fa/ps, 16 файлов сообщений
3. **Главная** (`src/app/[locale]/page.tsx`): **кинематографичная заставка** (CinematicIntro: 5 «студий»-госструктур по 3 сек каждая + голливудский титул «Règlement départemental Enfance-Famille 2025» с золотым градиентом) → hero с градиентом + 3D-сцена (парящие книги законов, щит, тор, частицы, параллакс за мышью) → секция **Cast** «В ролях» (вся иерархия: 5 актов, 21 участник, эмблемы) → **полный регламент** через `DocShell`
4. **3D**: `src/components/three/HeroScene.tsx` (R3F 9 + drei 10), `HeroSceneClient.tsx` — клиентская обёртка (в Server Component `ssr:false` запрещён в Next 16!)
5. **Документы**: сайт = одна страница. Регламент читается напрямую из `data/documents/dep49-rdef-2025.md` (fs, без БД!), PDF оригинала скачан в `public/documents/DEP49_202507_RDEF.pdf` (ссылка в DocShell). `DocShell.tsx` (`src/components/doc/`) — спойлеры по уровням вложенности (цветное кодирование уровней 2-6), оглавление, поиск по тексту, «Скачать PDF»
6. **Docker**: `docker-compose.yml` (app, worker, postgres+pgvector, redis, meilisearch, minio, createbuckets, caddy), `Dockerfile`, `Dockerfile.worker`, `Caddyfile`
7. **Документация**: `PLAN.md` (роадмап по фазам), `ARCHITECTURE.md` (полная архитектура)
8. **Бэкап**: `scripts/backup.sh` (rsync-снапшоты на HDD `/media/cyberdj/HDD_1/backup/ef-site/`, ротация 30, шифрованный pg_dump)
9. **Миграция сессий**: `scripts/migrate-session.sh` — см. ниже
10. Git-репозиторий (пользователь сам решает когда коммитить)
11. **Кинематографичная заставка + иерархия власти**: `src/components/cine/` — `CinematicIntro.tsx` (клиентский оверлей, 5 студий × 3 сек + титул 5.2 сек, пропуск кликом/Esc/кнопкой, уважает prefers-reduced-motion), `Cast.tsx` (серверная секция со всей иерархией), `Emblem.tsx` (21 SVG-эмблема в золотом стиле кинокомпаний). Данные: `src/lib/power-hierarchy.ts` (`POWER_HIERARCHY`, `INTRO_STUDIOS`, `DOC_TITLE/YEAR/SUB`). Анимации: `cine-*` keyframes в `globals.css`. i18n: ключи `cine.*` в 16 messages.

## Что убрано по требованию пользователя (август 2026)

- **Все демо-кнопки**: nav-ссылки на несуществующие страницы (docs/forms/assistant/forum/account) убраны из Header/Footer, `SideNav` отключён в layout, CTA-кнопки hero удалены, `SidePanel`/`ChangelogPanel` больше не используются
- **Шарик-игрушка** (`ClickToy`) убран с главной (август 2026, компонент остался в `src/components/toy/`)
- Layout теперь: Header (лого + переключатель языка) сверху, контент ниже. Роуты `/docs` и `/api/doc/[slug]/pdf` остались в коде (БД-зависимые), но ссылок на них в UI нет

## Деплой и команды (август 2026)

- **Сервер**: `oci-a1` = 89.168.57.4 (SSH-алиас из `~/.ssh/config`, user ubuntu, ключ). Стек Docker Compose в `/home/ubuntu/ef-site`, приложение — standalone-сборка в `/home/ubuntu/ef-site-app` (монтируется в контейнер app read-only)
- **Деплой**: `npm run deploy` (= `node scripts/deploy.mjs`: build → staging standalone+static+public → tar.gz → scp → замена на сервере с бэкапом → restart app → health check). `npm run deploy:fast` — без пересборки. Бэкапы: `/home/ubuntu/ef-site-app.bak-*`, ротация 3
- **БД удалённо**: postgres проброшен на loopback сервера (`127.0.0.1:5432:5432` в compose), локально — SSH-туннель `npm run tunnel` / `npm run tunnel:stop` (скрипт `scripts/db-tunnel.ps1`). После туннеля локальный сайт читает БД сервера (переводы!). Проверка: `npm run db:test`
- **Прочее**: `npm run logs` (логи app), `npm run status` (контейнеры сервера). Makefile дублирует всё это для WSL/Linux (make на Windows не установлен)
- **Важно**: правки кода НЕ попадают на сервер сами — только через deploy. Git push ≠ деплой

## ⚠️ ВАЖНЫЕ ФАКТЫ О СРЕДЕ (читать обязательно!)

- **Проект живёт в `/home/cyberdj/ef-site`** (ext4). Раньше был на `/media/cyberdj/HDD_1/Enfance-Famille_site` (NTFS) — **НЕ ВОЗВРАЩАТЬ**: NTFS-том давал I/O errors, node_modules на нём не работает, диск требует chkdsk из Windows. HDD_1 используется ТОЛЬКО для бэкапов (`/media/cyberdj/HDD_1/backup/ef-site/`).
- **opencode запускается из VS Code (snap)** → его данные: `~/snap/code/254/.local/share/opencode/` (SQLite `opencode.db`!). НЕ там, где ждёшь.
- **Сессии привязаны к пути проекта**: при переносе проекта чаты «пропадают». Решение: `./scripts/migrate-session.sh` (UPDATE directory + project_id в opencode.db, бэкап БД автоматический, идемпотентен). project_id проекта ef-site = `8df3aca01a798535b23f594075a4f7f9f7461e55`.
- **Node 22** установлен через nodesource (был apt 18 → переустановлен). `npm` чистый.
- Запуск: `npm run dev` (порт 3000), сборка: `npm run build`, линт: `npm run lint`.
- Лаунчер `oc-ef.sh` в корне запускает opencode в этом каталоге.

## Ожидаемые фазы (из PLAN.md)

0. Каркас — ✅ сделано
1. i18n + главная — ✅ сделано
1b. Кинозаставка + иерархия власти (Cast) — ✅ сделано (идея: «постеры» на фото в киностиле — след. шаг)
2. База документов: загрузка PDF регламента (FR), просмотр, версии, проверка источников, поиск
3. Переводы: AI-пайплайн + статусы вычитки, 16 языков
4. Формы → PDF (pdf-lib в браузере, данные не покидают клиент) — для MDS
5. Кабинеты: better-auth, профили, подписки, уведомления
6. Форум + чат
7. LLM-юрист (RAG, цитаты, контроль источников)
8. Другие регионы, PWA, приложение

**Следующий логичный шаг**: фаза 2 — модель `documents` (Drizzle), поднять Docker-стек, Meilisearch, загрузка PDF. Пока сайт работает как одна страница без БД (регламент с диска).

## Стиль общения с пользователем

- Пользователь пишет по-русски, отвечать по-русски
- Очень мотивирован («будем отжигать!»), любит амбициозные фичи — не отговаривать, а включать в архитектуру
- Любит спрашивать «а можно ли X?» — отвечать честно, с архитектурными решениями
- Перед крупными решениями — вопросы через question-инструмент, с рекомендацией первым пунктом
- Код: TS строгий, Server Components по умолчанию, логические CSS-свойства (RTL), без комментариев в коде (правило!), без emoji в файлах

