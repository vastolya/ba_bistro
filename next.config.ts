import type { NextConfig } from "next";
import { eventsEnabled } from "./src/content/site";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Боевой сервер — VPS с nginx: он делает 301 http→https и www→без www.
  // Здесь — только адрес без хвостового слэша (по умолчанию в Next.js).
  poweredByHeader: false,
  // Значок Next.js в углу при разработке закрывал кнопки. Окно с ошибками всё равно появляется.
  devIndicators: false,
  // Тестовая площадка: SITE_NOINDEX=1 в .env.production закрывает весь сайт от поисковиков. На боевом не задавать.
  // Читается при сборке: после изменения нужен npm run build.
  async headers() {
    if (process.env.SITE_NOINDEX !== "1") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  async redirects() {
    return [
      // Страницы меню больше нет — меню в PDF. Старый адрес ведёт на файл.
      { source: "/menu", destination: "/menu.pdf", statusCode: 301 },
      // Адреса нынешнего сайта заказчика (seo/seo-strategy.md, п. 4): если они в индексе, вес переходит на новые страницы.
      { source: "/manzherok", destination: "/", statusCode: 301 },
      { source: "/manzherok/menu", destination: "/menu.pdf", statusCode: 301 },
      // Адреса из семантического ядра заказчика (24.12.2026): контакты у нас — «Как найти», меню — /menu.pdf.
      { source: "/contacts", destination: "/kak-najti", statusCode: 301 },
      { source: "/menu-ba.pdf", destination: "/menu.pdf", statusCode: 301 },
      { source: "/visit", destination: "/kak-najti", statusCode: 301 },
      // Пока события скрыты (eventsEnabled в src/content/site.ts), их адреса ведут на главную — временно (307), как франшиза.
      ...(eventsEnabled
        ? [{ source: "/event-opening.html", destination: "/sobytiya", statusCode: 301 as const }]
        : [
            { source: "/event-opening.html", destination: "/", permanent: false },
            { source: "/sobytiya/:path*", destination: "/", permanent: false },
          ]),
      // Франшизу сняли до готовности материалов, страница вернётся: переадресация временная (307),
      // чтобы браузеры и поисковики её не запомнили. Вернётся страница — удалить строку.
      { source: "/franshiza", destination: "/partneram", permanent: false },
    ];
  },
  experimental: {
    // Резюме в анкете на работу — до 10 МБ (src/content/jobs.ts) плюс остальные поля. По умолчанию предел 1 МБ.
    serverActions: { bodySizeLimit: "11mb" },
  },
  images: {
    // Фото уже нарезаны в webp под srcset (как в прототипе), оптимизатор нужен только для будущих загрузок из админки.
    qualities: [75],
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
