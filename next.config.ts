import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Боевой сервер — VPS с nginx: он делает 301 http→https и www→без www.
  // Здесь — только адрес без хвостового слэша (по умолчанию в Next.js).
  poweredByHeader: false,
  // Страницы меню больше нет — меню в PDF. Старый адрес ведёт на файл.
  async redirects() {
    return [{ source: "/menu", destination: "/menu.pdf", statusCode: 301 }];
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
