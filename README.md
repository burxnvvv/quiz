# MakroTest — Dinamik makroiqtisodiyot

Статический сайт-тест (HTML + CSS + JS, без сборки и зависимостей). 4 этапа (172 + 199 + 199 + 164 вопроса).

## Запуск на GitHub Pages
1. Создайте репозиторий (например `makrotest`) и загрузите **содержимое папки** (все файлы лежат в одном уровне, вложенных папок нет) (index.html, app.js, style.css, stage1-questions.js, stage2-questions.js, stage3-questions.js, stage4-questions.js, stage1-questions.json, stage2-questions.json, stage3-questions.json, stage4-questions.json, sw.js, manifest.webmanifest, icon.svg) в корень.
2. Settings → Pages → Source: *Deploy from a branch* → Branch: `main` / `(root)` → Save.
3. Через 1–2 минуты сайт откроется по адресу `https://<ваш-логин>.github.io/<репозиторий>/`.

Локально: откройте `index.html` двойным кликом (оффлайн-кэш работает только по http/https) или `python3 -m http.server` и зайдите на http://localhost:8000.

## Файлы и этапы
- `stage1-questions.js|json` — 1-bosqich (Dinamik makroiqtisodiyot), 172 вопроса. `stage2-questions.js|json` — 2-bosqich (Soliq va soliqqa tortish), 199 вопросов. `stage3-questions.js|json` — 3-bosqich (Tadbirkorlik asoslari), 199 вопросов. `stage4-questions.js|json` — 4-bosqich (Tadqiqot usullari va ko'nikmalari), 164 вопроса.
  Сайт читает `.js` (работает и при открытии файла двойным кликом); `.json` — тот же контент для справки. Формат: `{id, stageId, question, answers[4], correctAnswer}`; в документах правильный ответ — первый вариант (`correctAnswer: 0`).
- Варианты перемешиваются при каждом старте, правильность проверяется по ключу, а не по позиции.
- Прогресс раздельный: `quiz_stage1_progress`, `quiz_stage2_progress`, `quiz_stage3_progress`, `quiz_stage4_progress` (localStorage). Тема и звук общие. Старый ключ `dmq-state-v1` один раз переносится в 1-bosqich и не удаляется.
- Новый этап: добавьте `stageN-questions.js` (`window.QUIZ_DATA[N] = [...]`), подключите в `index.html` и `sw.js`, добавьте название в `STAGE_INFO` и ключ в `KEYS` в `app.js`.

## Режимы
Полный тест · Mashq (практика) · Imtihon (10/20/40/все, без подсказок) · Xatolar ustida ishlash.
Клавиши: 1–4 или A–D — ответ, → / Enter — дальше, ← — назад.
Данные хранятся в localStorage (тема, звук, статистика, ошибки, незавершённый тест). После обновления сайта на GitHub увеличьте `C='dmq-v5'` в `sw.js`, чтобы кэш обновился.
