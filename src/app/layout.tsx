import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CookieConsent } from "@/components/CookieConsent";
import { ContactWidget } from "@/components/ContactWidget";
import { Preloader } from "@/components/Preloader";
import { JsonLd } from "@/components/JsonLd";
import { organizationJsonLd } from "@/lib/seo";
import { site } from "@/content/site";
import "./globals.css";

// Medeo Sans и Valera Sans — из айдентики (лицензии: src/fonts/*.txt).
// Regular/Medium/Bold Medeo и Semibold Valera собраны из файлов брендбука (02 Шрифты):
// woff2 с подмножеством кириллица + латиница + знаки (₽, №, стрелки), имена и лицензия сохранены.
// Black — только из прототипа главной (в брендбуке его нет), в нём лишь кириллица и цифры.
const medeo = localFont({
  src: [
    { path: "../fonts/medeo-regular.woff2", weight: "400" },
    { path: "../fonts/medeo-medium.woff2", weight: "500" },
    { path: "../fonts/medeo-bold.woff2", weight: "700" },
    { path: "../fonts/medeo-black.woff2", weight: "900" },
  ],
  variable: "--font-medeo",
  display: "swap",
});

// UI-кит: H2 — Valera Semibold, акцентный H3 — Valera Regular.
// Здесь урезанный набор (основная кириллица, 0–3, базовая пунктуация). Недостающие знаки — цифры 4–9, «+», «-»,
// ₽, э/ц/щ/ъ, латиница — в public/fonts/valera-*-{digits,extra,latin}.woff2: семейство «Valera Extra»
// с unicode-range (globals.css), браузер качает файл, только когда такой знак есть на странице.
const valera = localFont({
  src: [
    { path: "../fonts/valera-regular.woff2", weight: "400" },
    { path: "../fonts/valera-semibold.woff2", weight: "600" },
  ],
  variable: "--font-valera",
  display: "swap",
  preload: false,
  // Без метрической подмены Arial: иначе знаки, которых нет в этом файле, брались бы из неё,
  // а не из дополнений «Valera Extra» (globals.css).
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "БА — ресторан в Манжероке", template: "%s — ресторан БА" },
  applicationName: "БА",
  formatDetection: { telephone: false },
  verification: {
    // Коды подтверждения прав в Вебмастере и Search Console. Не секрет; не удалять — права слетят.
    yandex: "30c27b22356a7ac6",
    google: "LmPFZej_G1xLDjs1YAOpu-DwqWE2DiWhsyiqZVLUUX8",
  },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${medeo.variable} ${valera.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Preloader />
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:h-auto focus:w-auto focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          К содержимому
        </a>
        <SiteHeader />
        <div id="content" className="flex-1">
          {children}
        </div>
        <SiteFooter />
        {/* Событие модалкой поверх страницы (перехват /sobytiya/[slug], см. app/@modal). */}
        {modal}
        <ContactWidget />
        <CookieConsent counterId={process.env.NEXT_PUBLIC_METRIKA_ID} />
        <JsonLd data={organizationJsonLd()} />
      </body>
    </html>
  );
}
