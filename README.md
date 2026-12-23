# Сайт ресторана БА

Next.js 16 (App Router, Cache Components) + Tailwind CSS 4. SEO-основа — `../seo/seo-strategy.md`.

## Запуск

```bash
npm install
cp .env.example .env.local   # заполнить по необходимости
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

## Где что

| Что | Где |
|---|---|
| Название, адрес, телефон, часы, координаты (NAP) | `src/content/site.ts` — единый источник для вёрстки, Schema.org и метатегов |
| Меню | `public/menu.pdf` — заменить файл, имя оставить |
| События | `src/content/events-data.ts` (позже — админка, см. ниже); карточка — `src/components/EventCard.tsx` (одна на главную и афишу) |
| Иллюстрации из брендбука | файлы в `public/illustrations/`, список с размерами — `src/content/illustrations.ts`, вывод — `<Illustration name="…" />` |
| Метатеги и JSON-LD | `src/lib/seo.ts` |
| Главная (перенос прототипа) | `src/app/page.tsx`, стили `src/app/home.css`, карусели `src/components/home/` |
| Токены айдентики (цвета, шрифты, размеры текста) | `src/app/globals.css` (`@theme`) |
| Классы заголовков, ссылок и кнопок | `src/app/globals.css` (`@utility`, см. «Вёрстка» ниже) |
| Шрифты | `src/fonts/`, подключение — `src/app/layout.tsx` |
| Запрос партнёра (окно «Заполните форму» на `/partneram`) | `src/app/actions/partner.ts`, `src/components/PartnerForm.tsx`, вид — `src/app/partneram/partneram.css`; логотипы партнёров и направления — `src/content/partners.ts` |
| Общее у форм от руки (линии, телефон, согласие, ошибки) | `src/components/handForm.tsx`, `src/components/hand-form.css` |
| Анкета на работу (с резюме) | `src/app/actions/job.ts`, `src/components/JobForm.tsx`, вид — `src/app/rabota/rabota.css`; форматы и размер файла — `src/content/jobs.ts` |
| 404 для несуществующих событий | `src/proxy.ts` |
| Страница 404 («Кот всё съел…») | `src/app/not-found.tsx`, `src/app/not-found.css`; рисунок — `src/components/notfound/` (грузится только на 404, через `CatSnackLazy`) |
| Переадресации (старые адреса, `/menu` → PDF, `/franshiza` → `/partneram`) | `next.config.ts`, `redirects()`; http→https и www — в nginx |

## Вёрстка: правила

- **Шрифты.** Рукописный Valera Sans — заголовки, печатный Medeo Sans — текст. (Это отступление от UI-кита брендбука,
  где H1 — Medeo Bold: заказчику так ближе.) Главная — исключение: её леттеринг перенесён из прототипа (`home.css`).
- **Классы вместо наборов размеров** (все в `globals.css`, меняются в одном месте):

  | Класс | Что |
  |---|---|
  | `title-page` | H1 страницы |
  | `title-section` | H2 раздела |
  | `title-kicker` | надзаголовок над H1, рукописные реплики |
  | `title-card` | заголовок карточки |
  | `label` | мелкая подпись над значением («Адрес», дата события) |
  | `hand-link` | рукописная ссылка с подчёркиванием от руки («Все события») |
  | `pill-button pill-button-dark` / `pill-button` | главная (чёрная) / второстепенная (белая) кнопка — та же, что в шапке |
  | `reveal-on-scroll` | иллюстрация «въезжает» при прокрутке (не на первом экране) |

- **Заголовок секции главной** — `.home-heading` в `home.css` («Что будешь?», «Что будет у Ба», «Галерея»).
- **Экраны.** Главная на десктопе листается по экрану (CSS scroll snap); на телефоне — обычная прокрутка.
- **Шрифтовые файлы.** Medeo Regular/Medium/Bold и Valera Semibold собраны из файлов брендбука («02 Шрифты»)
  в woff2 с подмножеством «кириллица + латиница + ₽ № стрелки» (`python -m fontTools.subset`, имена и лицензия
  сохранены — лицензия Valera разрешает только такое техническое подмножество). Medeo Black — из прототипа
  (в брендбуке его нет), в нём только кириллица и цифры.

## Страницы

`/`, `/kak-najti`, `/sobytiya`, `/sobytiya/[slug]`, `/partneram`, `/rabota`, `/politika`, `/soglasie`, 404,
`/sitemap.xml`, `/robots.txt` (с Clean-param для Яндекса).

## Решения

- **H1 главной** — «Ба · Ресторан в Манжероке» (поисковый), слоган «Ба, мне три!» — визуальный.
- **Фото** — готовые webp-нарезки прототипа через `srcset`, без оптимизатора Next.js.
- **Метрика** грузится только после согласия в cookie-баннере. Цели: `phone_click`, `route_click`, `map_open`, `messenger_click`, `partner_lead`, `job_application`.
- **Яндекс Карта** на `/kak-najti` (`YandexMap`) грузится после самой страницы. Её высота — меньше 300 px: выше Яндекс показывает в виджете рекламу (проверено 21.12.2026). В окне «Схема на горе» (`FindMap`) — только схема из буклета, перерисованная вектором (`BookletMap`); путь на горе — рисунок `MountainScene`, вид — `najti.css`.
- **События** читаются через `use cache` с тегом `events`. Админка (Payload CMS) после сохранения вызовет `revalidateTag("events")`.
- **Редиректы** http→https и www→без www — в nginx на VPS. Там же нужен `client_max_body_size 11m;` — иначе резюме больше 1 МБ не пройдёт.

## Ждём от заказчика (`TODO(заказчик)` в коде)

- точные координаты Ба на горе, почта, ссылка на MAX, часы работы (включая выходные);
- реквизиты юрлица (ИНН, ОГРН) для подвала и юридических страниц;
- меню с ценами;
- реальные события: в материалах их нет, на сайте два демо-события (noindex, не в sitemap, плашка «Демо» — на странице события);
- условия для групп и поставщиков;
- решение по позиционированию («котлетная», «вагю»);
- домен, счётчик Метрики, бот Telegram для заявок.

## Не сделано в прототипе

- публичная строка об авторе шрифта — её требует лицензия Valera Sans: «Valera Sans — Валерий Исаченков, valerasketch.ru» (подвал или страница с выходными данными);
- админка событий (Payload CMS);
- отправка заявок на почту (SMTP);
- планшетная вёрстка главной сверх брейкпоинтов прототипа (700 / 900 px);
- apple-touch-icon и OG-картинки под каждую страницу;
- IndexNow.
