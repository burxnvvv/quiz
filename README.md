# MakroTest — Dinamik makroiqtisodiyot

Статический сайт-тест (HTML + CSS + JS, без сборки и зависимостей). 172 вопроса из `5-Kurs Dinamik makroiqtisodiyot (IQ_uz_IX).docx`.

## Запуск на GitHub Pages
1. Создайте репозиторий (например `makrotest`) и загрузите **содержимое папки** (index.html, app.js, style.css, questions.js, questions.json, sw.js, manifest.webmanifest, icon.svg) в корень.
2. Settings → Pages → Source: *Deploy from a branch* → Branch: `main` / `(root)` → Save.
3. Через 1–2 минуты сайт откроется по адресу `https://<ваш-логин>.github.io/<репозиторий>/`.

Локально: откройте `index.html` двойным кликом (оффлайн-кэш работает только по http/https) или `python3 -m http.server` и зайдите на http://localhost:8000.

## Файлы
- `questions.js` — база вопросов, которую читает сайт. `questions.json` — тот же контент для справки/правок.
  Формат: `{id, question, answers[4], correctAnswer}`; `correctAnswer` — индекс правильного ответа в исходном массиве (в документе всегда `0`, первый вариант).
  При правке меняйте `questions.js` (или сгенерируйте его из JSON: `window.QUESTIONS = <содержимое json>;`).
- Варианты перемешиваются при каждом старте: сессия хранит порядок `opts[id][позиция] = исходный индекс`, правильность проверяется по ключу, а не по позиции.

## Режимы
Полный тест · Mashq (практика) · Imtihon (10/20/40/все, без подсказок) · Xatolar ustida ishlash.
Клавиши: 1–4 или A–D — ответ, → / Enter — дальше, ← — назад.
Данные хранятся в localStorage (тема, звук, статистика, ошибки, незавершённый тест). После обновления сайта на GitHub увеличьте `C='dmq-v1'` в `sw.js`, чтобы кэш обновился.
