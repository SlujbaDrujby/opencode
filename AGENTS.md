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
12. **Auth + форум MVP (август 2026)**: better-auth 1.7.1 (email+пароль) — `src/lib/auth.ts`, API-роут `/api/auth/[...all]`, клиент `src/lib/auth-client.ts`, хелпер `getSessionUser()` в `src/lib/session.ts`. Таблицы auth в `schema.ts`: **обязательны camelCase-свойства** (emailVerified, expiresAt, userId, issuer и т.д. — требование drizzle-адаптера better-auth; поле `issuer` появилось в 1.7 и NOT NULL). Форум: таблицы forum_categories/threads/posts/translations; категории help/legal/documents/feedback (названия только в i18n), сид ленивый `ensureForumCategories()`. Страницы `/forum`, `/forum/c/[category]`, `/forum/t/[id]`, `/login`, `/register`; Server Actions в `src/server/forum-actions.ts` (валидация title 4..180 / body 2..20000, лимиты 3 темы/час и 5 постов/мин). Автоперевод постов: `src/lib/llm.ts` (Mistral mistral-small-latest) → кэш `forum_translations`; без MISTRAL_API_KEY показывается оригинал. i18n: ключи nav.login/logout, auth.*, forum.* во всех 16 messages (скрипт-донор `scripts/i18n-forum-keys.mjs`). Миграции применять скриптом `node scripts/db-apply-idempotent.mjs` (журнал drizzle был пуст, теперь консистентен). **На сервере в env нужен свой BETTER_AUTH_URL** (= публичный origin), локально http://localhost:3000 уже в .env.
13. **Пайплайн перевода регламента (август 2026)**: канонический FR — `data/documents/dep49-rdef-2025.md`, генерируется `scripts/extract-pdf-v2.mjs --write` из `public/documents/DEP49_202507_RDEF.pdf`. ВАЖНО: старые экстракторы (`ingest-pdf.ts` c pdftotext -layout и v1 `extract-pdf.mjs`) перемешивали двухколоночную вёрстку по Y-координатам; v2 использует внутренний порядок чтения PDF (колонки идут последовательным потоком) + склейку абзацев по dy + разрез известных лейблов (LABEL_SPLIT_RE) + md-таблицы из числовых строк + поглощение переносов заголовков a/b/c. Бэкап старого файла: `%TEMP%\fr-backup-v1.md`. Переводы атомарно хранятся в таблице `translation_segments` (document_id, seq, lang, kind, fr_text, fr_hash, text, status missing→verified→published, qa_issues; миграция `drizzle/0005_add_translation_segments.sql`, у id DEFAULT gen_random_uuid()). Пайплайн: `doc-segment.mjs` (FR md → сегменты, перезапись с нуля; нормализует CRLF → `\n` перед разбивкой, иначе при CRLF-файле всё схлопывается в 1 блок; заглавие вставляется как сегмент seq=0 kind `title` из `documents.title` — инвариант «seq=0 = заглавие»), `doc-translate.mjs --lang ru [--limit N] [--batch-size 4] [--rpm 13] [--provider gemini|openrouter|groq|mistral] [--model X] [--dry]` (батчи по N сегментов → OpenAI-совместимый API → авто-QA: цифры/длина/CJK/markdown-маркеры/чужой алфавит/доля кириллицы для ru и uk → retry на 429; переводит т.ч. заголовок seq=0, стирая ведущее `# `; для заголовка проверка маркера отключена; резюм: пропускает verified/published), `doc-build-md.mjs --lang ru [--publish]` (склейка сегментов → ФАЙЛ `data/translations/<slug>.<lang>.md`, первая строка `# <переведённый title>`; без --publish пишет превью в %TEMP%\built-ru.md; без --force отказывается при незавершённых сегментах). Ключи: GEMINI_API_KEY в `.env` (бесплатный тариф AI Studio). Модели Gemini (авг 2026): gemini-2.0-flash УДАЛЁН (404); рабочие бесплатные: `gemini-3.5-flash-lite` (основной, отдельная квота), `gemini-3.1-flash-lite`; `gemini-2.5-flash` исчерпывает квоту за ~20 запросов; в PRESETS дефолт `gemini-2.5-flash` — ОБЯЗАТЕЛЬНО передавать `--model gemini-3.5-flash-lite`. Глоссарий юртерминов в GLOSSARY внутри doc-translate.mjs.
14. **Канон FR живёт на диске, НЕ в БД (сентябрь 2026)**: главная `src/app/[locale]/page.tsx`, `docs/[slug]/page.tsx` и админка `/admin/doc` читают FR из `data/documents/dep49-rdef-2025.md` (единственный источник правды). Хелпер `src/lib/document-file.ts` (`readDocFile`/`writeDocFile`). Экшен `saveDocText` пишет в файл, БД-таблица `documents` для контента больше не используется (осталась только как makeDB/сегменты-референс). **На сервере `data/documents` монтируется writable volume** (как `data/translations`), правки через `/admin/doc` → файлы → сразу видны без деплоя. Deploy сеет файлы только при первом деплое (пустой каталог), живые правки не затирает. Выгрузку серверных правок в репо делать вручную (rsync/копипаст).

15. **Переводы — файлы, НЕ БД (сентябрь 2026, решение пользователя)**: переводы лежат в `data/translations/<slug>.<lang>.md` (4 языка уже экспортированы: en/es/ru/uk), формат — первая строка `# <переведённый title>`, далее тело md. **Файл существует = перевод опубликован** (status=published), нет — сайт показывает FR. Читает/пишет хелпер `src/lib/translation-file.ts` (`readTranslationFile`/`writeTranslationFile`; возвращает {lang, title, contentMd, exists, updatedAt}). Главная и `docs/[slug]` берут переводы только из файлов. `/admin/doc` языковые вкладки пишут в файлы (action `saveTranslationText`), FR — в БД как раньше. Экспорт из БД: `node scripts/export-translations.mjs` (одноразово, бэкап в `data/documents`). `doc-build-md.mjs --publish` теперь пишет `data/translations/<slug>.<lang>.md` вместо `translations.content_md`. **На сервере каталог монтируется volume'ом** `./data/translations:/app/data/translations` (docker-compose, writable); deploy-скрипт сеет файлы только при первом деплое (пустой каталог), дальше админка правит их прям на сервере, деплой не затирает живые правки. Выгрузку серверных правок в репо делать вручную (rsync/копипаст).

16. **Админ-редактор текста** (`/admin/doc`, доступ только role=admin): вкладки FR + 15 языков, textarea с raw markdown, live-превью (react-markdown), кнопка Save. FR-вкладка пишет `documents.content_md` (+title), языковые — файлы `data/translations/<slug>.<lang>.md` (см. п.15). Экшены: `src/server/doc-admin-actions.ts` (`saveDocText`, `saveTranslationText`, `resegmentDoc`). Link «Admin» в `UserMenu` появляется при role=admin (лучэ-auth `user.additionalFields.role` + `inferAdditionalFields` в auth-client — БЕЗ этого клиент не видит role!). Пароль админа (cyberdj777@gmail.com): EfAdmin2026! (сброшен август 2026, хеш scrypt через better-auth).

17. **Стиль документов (август 2026)**: всё UI-конфигурирование вынесено в `src/lib/site-config.ts` — `WINDOWS_SYSTEM_FONTS` (список для справки), `FONTS`/`FONT_VARS` (шрифтовые стеки, прокидываются на `<html>` в `layout.tsx` как `--ef-font-*`; globals.css: `body` и `html[lang]` оверрайды читают `var(--ef-font-*)`), `HEADING_LEVELS` (уровни 1–6: `bar` — единый border-s-цвет линии, `lead`, `dot` — bg для точек TOC, `indent`, `font`, `texture` — PNG из `src/png/`). `DocShell` читает заголовки только из `HEADING_LEVELS` (удалены локальные LEVEL_ACCENT/LEVEL_INDENT/LEVEL_FONT и поле `guide`). Линии: у заголовков-спойлеров, h5 и при открытом контенте — единые **`border-s-2` цвета `bar`** уровня. Заголовки-спойлеры: чип «свёрнуто» убран, стрелка `text-lg`, тултип `title` = ключи `docs.single.expand`/`collapse` (во всех 16 локалей; `collapsed` оставлен, не используется), фон = текстура уровня через inline `background-image`. Контент разделов: **`max-h-[400px]`** + `overflow-y-auto`, фон и контур окошка — `DOC_CONTENT_BOX` (`bg` + `frame` — классы на CSS-переменных `--ef-box-bg-l/d` и `--ef-box-frame-l/d`). Значения цветов: `DOC_CONTENT_COLORS` (hex+alpha) в site-config, `DOC_BOX_VARS` превращает их в `rgba()` и прокидываются на `<html>` (как FONT_VARS). Для админа есть плавающий **редактор цвета** `ColorTuner` (`src/components/ColorTuner.tsx`, кнопка внизу справа): hex-пикер + слайдер прозрачности на каждый из 4 токенов, правки применяются живьём и хранятся в localStorage (`ef-doc-box-colors`), кнопка Copy выдаёт готовый блок `DOC_CONTENT_COLORS` для вставки в site-config, Reset возвращает дефолты. Радиусы: все `rounded-*` = **4px** — токены `--radius(-xs…4xl)` в `@theme inline` globals.css (`.rounded`, `.rounded-md/lg/xl/2xl` = `.25rem`, `rounded-full` остался кругом, скроллбар 4px).

18. **PNG-страницы-таблицы регламента (сентябрь 2026)**: страницы, которые в PDF — только большие таблицы (барèмы, пикусы), вставляются в md как **инвертированные PNG** (сайт тёмный). Исходники сканов — `data/documents/page_<n>.png`, инвертированные для сайта — `public/documents/page_<n>_web_inv.png`, в md подключаются markdown-картинкой `![...](/documents/page_<n>_web_inv.png)` под маркером `<!-- ===================== PAGE n ===================== -->` (примеры: PAGE 16, PAGE 37, PAGE 67, PAGE 68). Инверсию делает постоянный скрипт **`node scripts/invert-png.mjs <n>`** (sharp: greyscale + negate → png; флаги `--input`, `--output`, `--dry`). НЕ удалять и не переписывать скрипт после одноразового использования — он общий инструмент, переиспользуется на каждую новую табличную страницу. ВАЖНО: модель opencode НЕ видит содержимое изображений — пользователь сам присылает PNG, а ассистент делает инверсию и вставку «вслепую» (подпись `![Page n]...` нейтральная, уточнение заголовка — за пользователем).

## Что убрано по требованию пользователя (август 2026)

- **Все демо-кнопки**: nav-ссылки на несуществующие страницы (docs/forms/assistant/forum/account) убраны из Header/Footer, `SideNav` отключён в layout, CTA-кнопки hero удалены, `SidePanel`/`ChangelogPanel` больше не используются
- **Шарик-игрушка** (`ClickToy`) убран с главной (август 2026, компонент остался в `src/components/toy/`)
- Layout теперь: Header (лого + переключатель языка) сверху, контент ниже. Роуты `/docs` и `/api/doc/[slug]/pdf` остались в коде (теперь тоже читают файлы, `/api/...pdf` — БД-зависимый), но ссылок на них в UI нет

## Деплой и команды (август 2026)

- **Сервер**: `oci-a1` = 89.168.57.4 (SSH-алиас из `~/.ssh/config`, user ubuntu, ключ). Стек Docker Compose в `/home/ubuntu/ef-site`, приложение — standalone-сборка в `/home/ubuntu/ef-site-app` (монтируется в контейнер app read-only)
- **Деплой**: `npm run deploy` (= `node scripts/deploy.mjs`: build → staging standalone+static+public+data/translations → tar.gz → scp → замена на сервере с бэкапом → restart app → health check). `npm run deploy:fast` — без пересборки. Бэкапы: `/home/ubuntu/ef-site-app.bak-*`, ротация 3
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

