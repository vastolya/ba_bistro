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
| Меню | `src/content/menu.ts` |
| События | `src/content/events-data.ts` (позже — админка, см. ниже); карточка — `src/components/EventCard.tsx` (одна на главную и афишу) |
| Франшиза: тексты и цифры | `src/content/franchise.ts`; слайды — `src/app/franshiza/page.tsx`, `src/components/franchise/` |
| Иллюстрации из брендбука | файлы в `public/illustrations/`, список с размерами — `src/content/illustrations.ts`, вывод — `<Illustration name="…" />` |
| Метатеги и JSON-LD | `src/lib/seo.ts` |
| Главная (перенос прототипа) | `src/app/page.tsx`, стили `src/app/home.css`, карусели `src/components/home/` |
| Токены айдентики (цвета, шрифты, размеры текста) | `src/app/globals.css` (`@theme`) |
| Классы заголовков, ссылок и кнопок | `src/app/globals.css` (`@utility`, см. «Вёрстка» ниже) |
| Шрифты | `src/fonts/`, подключение — `src/app/layout.tsx` |
| Форма заявки | `src/app/actions/lead.ts`, `src/components/LeadForm.tsx` |
| 404 для несуществующих событий | `src/proxy.ts` |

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
  | `hand-button` / `hand-button-outline` | акцентная / второстепенная кнопка в стиле Ба |
  | `reveal-on-scroll` | иллюстрация «въезжает» при прокрутке (не на первом экране) |

- **Заголовок секции главной** — `.home-heading` в `home.css` («Что будешь?», «Что будет у Ба», «Галерея»).
- **Экраны.** Главная и франшиза на десктопе листаются по экрану (CSS scroll snap); на телефоне — обычная прокрутка.
- **Шрифтовые файлы.** Medeo Regular/Medium/Bold и Valera Semibold собраны из файлов брендбука («02 Шрифты»)
  в woff2 с подмножеством «кириллица + латиница + ₽ № стрелки» (`python -m fontTools.subset`, имена и лицензия
  сохранены — лицензия Valera разрешает только такое техническое подмножество). Medeo Black — из прототипа
  (в брендбуке его нет), в нём только кириллица и цифры.

## Страницы

`/`, `/menu`, `/kak-najti`, `/sobytiya`, `/sobytiya/[slug]`, `/franshiza`, `/partneram`, `/politika`, `/soglasie`, 404,
`/sitemap.xml`, `/robots.txt` (с Clean-param для Яндекса).

## Решения

- **H1 главной** — «Ба · Ресторан в Манжероке» (поисковый), слоган «Ба, мне три!» — визуальный.
- **Фото** — готовые webp-нарезки прототипа через `srcset`, без оптимизатора Next.js.
- **Метрика** грузится только после согласия в cookie-баннере. Цели: `phone_click`, `route_click`, `map_open`, `messenger_click`, `franchise_lead`, `partner_lead`.
- **Яндекс Карта** на `/kak-najti` грузится по клику (PageSpeed).
- **3D-миски** на странице меню (`/menu`), под шапкой: `public/models/patty.glb`, `salmon.glb`, `puree.glb`, `pickles.glb` и `salad.glb` (свои модели из Meshy AI, атрибуция не нужна). Исходники по 140–156 МБ сжаты так: `npx @gltf-transform/cli optimize in.glb out.glb --simplify-ratio 0.015 --simplify-error 0.01 --compress quantize --texture-compress webp --texture-size 1024`. Затем `node scripts/tasty-glb.mjs` — цветокор и матовость, чтобы еда не выглядела пластиковой. Свет — своё окружение `public/models/food-env.hdr` из `scripts/food-env.mjs` (направленный тёплый свет, чтобы был объём). Нет файла — нет блока. model-viewer грузится, только когда блок близко к экрану.
- **События** читаются через `use cache` с тегом `events`. Админка (Payload CMS) после сохранения вызовет `revalidateTag("events")`.
- **Редиректы** http→https и www→без www — в nginx на VPS.

## Ждём от заказчика (`TODO(заказчик)` в коде)

- адрес, точка входа, координаты, телефон, почта, Telegram, часы работы (включая выходные);
- реквизиты юрлица (ИНН, ОГРН) для подвала и юридических страниц;
- меню с ценами;
- реальные события: в материалах их нет, на сайте два демо-события (noindex, не в sitemap, плашка «Демо» — на странице события);
- цифры франшизы — сейчас на `/franshiza` ВЫМЫШЛЕННЫЕ цифры и условия (`src/content/franchise.ts`), публиковать нельзя;
- условия для групп и поставщиков; условия парковки;
- решение по позиционированию («котлетная», «вагю»);
- домен, счётчик Метрики, бот Telegram для заявок.

## Не сделано в прототипе

- публичная строка об авторе шрифта — её требует лицензия Valera Sans: «Valera Sans — Валерий Исаченков, valerasketch.ru» (подвал или страница с выходными данными);
- админка событий (Payload CMS);
- отправка заявок на почту (SMTP);
- планшетная вёрстка главной сверх брейкпоинтов прототипа (700 / 900 px);
- apple-touch-icon и OG-картинки под каждую страницу;
- IndexNow.
