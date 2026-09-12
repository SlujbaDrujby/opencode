# Формат файла dep49-rdef-2025.md

Рабочий файл: `data/documents/dep49-rdef-2025.md` (канон FR, читается сайтом).
Версия со страницами удалена — страницы обозначаются прямо в рабочем файле.

Кодировка: UTF-8, переводы строк CRLF (как у всего репо на Windows).
Язык: французский, канонический. Правки делаются руками, без скриптов.

---

## 1. Маркер страницы

Новый лист PDF обозначается HTML-комментарием-разделителем:

```md
<!-- ===================== PAGE N ===================== -->
```

где `N` — печатный номер страницы PDF (тот, что виден на листе), НЕ порядковый.

Правила:
- обрамляется пустыми строками (минимум 1 сверху и 1 снизу, обычно 2–3);
- ставится в месте физического разрыва колонки/листа PDF;
- номера могут идти не подряд (в PDF есть пропуски/повторы вёрстки) — это нормально, дубликаты маркеров также допустимы (бывают на повороте колонки).

Пример:

```md
Références

- Code de l'action sociale et des familles.
Art. L 221-1 (conditions d'attribution)
Art. L 222-2 (conditions d'attribution)



<!-- ===================== PAGE 36 ===================== -->



#### L'aide à la famille par l’intervention d’une technicienne de l’intervention sociale et familiale ou d’une aide-ménagère.
```

---

## 2. Заголовки и их стиль (на сайте)

Стили заданы в `src/lib/site-config.ts → HEADING_LEVELS`. Уровни:

| Уровень | Разметка | Цвет полосы | Спойлер |
|---|---|---|---|
| 1 | `##` | серый | нет (Преамбула / разделы общего уровня) |
| 2 | `##` | синий / sky | да |
| 3 | `###` | зелёный / emerald | да |
| 4 | `####` | оранжевый / orange | да |
| 5 | `#####` | розовый / rose | нет (обычный h5 + окошко-скролл) |
| 6 | `######` | янтарный / amber | нет |

Фактическая иерархия в документе:

- `##` — разделы: `I- PRINCIPES GENERAUX`, `II – LE SERVICE PMI...`, `III - LES SERVICES DE L'ASE...`;
- `###` — подразделы: `A- COMPÉTENCE ET ORGANISATION`, `B – LES PRINCIPES RÉGISSANT...`, `B – LES PRESTATIONS D'AIDE SOCIALE À L'ENFANCE HORS DOMICILE` и одиночные (`Le recueil et le traitement de l'information préoccupante`);
- `####` — карточки prestations: `La planification et éducation familiale`, `Les aides financières`, `L'action éducative à domicile (AED)...` и т.д.;
- `#####` — подпункты внутри карточек: `Le droit de recours gracieux de l'usager`, `Le droit de recours contentieux de l'usager...`.

Названия заголовков — как в PDF, включая дефисы/тире оригинала (`I- PRINCIPES GENERAUX`, `B – ...`).

---

## 3. Структура карточки prestation

Заголовок карточки — `####`. Дальше — «поля» (секции карточки), каждое отдельным абзацем, с пустой строкой между:

```
Nature de la prestation

Bénéficiaires

Conditions d'attribution

Références

Procédures / Procédure

Intervenants

Participation
```

Поля идут в том порядке, в каком они в PDF; не у каждой карточки есть все поля.

Между полем и его содержимым — пустая строка. Содержимое — обычный текст (может быть несколько абзацев).

### ПРАВИЛО блока Références

- наименование кодекса/источника — начинается со знака `-` (напр. `- Code de l'action sociale et des familles`);
- сами артикли — строки БЕЗ знака `-`, идут сразу под кодексом (пустой строки между кодексом и артиклями НЕТ);
- между отдельными статьями кодекса пустых строк нет (одна строка на статью).

Пример:

```md
Références

- Code de l'action sociale et des familles
Art. L 221-1 (conditions d'admission)
Art. L 222-5 (conditions d'admission)
Art. L 228-1 et 228-2 (obligation alimentaire et participation)
Art. L 223-5 et L.223-4 (durée de la mesure et recueil de l'avis du mineur)
```

Если внутри Références несколько кодексов — каждый со своим `-`, артикли каждого под своим кодексом.

---

## 4. Списки

- маркированные: `- пункт` (с учётом пунктуации PDF, включая `;` на конце);
- нумерованные: `1. шаг`, `2. шаг` …;
- подпункты-рубрики внутри текста — жирным абзацем: `**1- L'appréciation des « ressources suffisantes » :**`, `**a/ Les secours exceptionnels**`, `**b) Une organisation départementale au service de l'enfance et de la famille**`.

Пример:

```md
- Une demande de l’intéressé(e) ou son accord ;
- Des ressources insuffisantes ;
- Une exigence d’intervenir pour la santé, la sécurité, l’entretien ou l’éducation de l’enfant ;

Il s’agit d’une prestation d’aide sociale donc subsidiaire (...). Son attribution est précédée d’une évaluation sociale obligatoire qui devra (...)

**1- L'appréciation des « ressources suffisantes » :**

Tous les revenus de la famille sont pris en compte ainsi que les prestations liées aux enfants.
```

---

## 5. Изображения (страницы-таблицы)

PNG-страницы лежат в `public/documents/` (имя `page_<n>_web.png` / `page_<n>_web_inv.png`), подключаются markdown-картинкой, с подписью-текстом до/после:

```md
**Barème des contributions des familles**

![Barème des contributions des familles](/documents/page_16_web.png)

Mise à jour en 2017
```

```md
Participation

Le montant de la participation demandée à la famille est calculé en référence au quotient familial.

![Participation de la famille au quotient familial](/documents/page_37_web_inv.png)
```

Сайт тёмной темы — изображения используются инвертированные (`_inv`), исходники в `data/documents/page_16.png` / `page_37.png`.

**Инверсия** (для каждой новой табличной страницы) — постоянный скрипт:
`node scripts/invert-png.mjs <n>` где `<n>` — печатный номер страницы.
Берёт `data/documents/page_<n>.png`, пишет `public/documents/page_<n>_web_inv.png` (sharp: greyscale + negate). Флаги: `--input <путь>`, `--output <имя>`, `--dry`.
Скрипт общий, НЕ удалять и не переписывать после использования.
ВАЖНО: модель opencode не видит изображения — пользователь присылает PNG, ассистент инвертирует и вставляет вслепую с маркером `<!-- ===================== PAGE n ===================== -->` и нейтральной подписью `![Page n](/documents/page_<n>_web_inv.png)`; заголовок уточняет пользователь.

---

## 6. Спецсимволы и ссылки

- Принудительный перенос внутри абзаца — `<Br>` (используется перед URL на стр. 1 Преамбулы);
- URL — обычным текстом (без `[текст](url)`):
  `https://www.maine-et-loire.fr/`
- Курсив в оригинале сохраняется звёздочками: `*TA Grenoble, 29 mars 2007, Mme GHAZI, AJDA 2007 1305*`.

---

## 7. Пустые строки и абзацы

- абзацы разделяются ровно одной пустой строкой;
- перед маркером страницы и после него — 2–3 пустые строки;
- списки: пункт-пункт подряд (без пустой строки между), после списка — пустая строка;
- в начале файла — 2 пустые строки, затем строка-колонтитул решения («Approuvé par délibération...»), затем маркер PAGE 1.

---

## 8. Пример готовой страницы (референс — стр. 32)

```md
<!-- ===================== PAGE 32 ===================== -->



### A – LES PRESTATIONS D'AIDE SOCIALE À L'ENFANCE A DOMICILE

#### Les aides financières

Nature de la prestation

Aide à domicile dans le cadre de l’aide sociale à l’enfance consistant en une aide financière susceptible d’être versée (...)

Bénéficiaires

Le père, la mère toute personne qui assume la charge effective d’un enfant ;

Les femmes enceintes confrontées à des difficultés sociales (...)

Conditions d’attribution

- Une demande de l’intéressé(e) ou son accord ;
- Des ressources insuffisantes ;
- Une exigence d’intervenir pour la santé, la sécurité, l’entretien ou l’éducation de l’enfant ;
```