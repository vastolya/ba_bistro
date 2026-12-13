import { NextResponse, type NextRequest } from "next/server";
import { eventSlugs } from "@/content/events-data";

/**
 * Настоящий 404 для несуществующих событий. Страница события рендерится потоком,
 * и notFound() внутри неё отдаёт 200 + noindex («мягкий 404»). Поэтому slug проверяем
 * до рендера. Когда события переедут в CMS, здесь будет быстрый запрос списка slug.
 */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slug && !eventSlugs.has(decodeURIComponent(slug))) {
    return NextResponse.rewrite(new URL("/__ne-najdeno", request.url));
  }
}

export const config = {
  matcher: "/sobytiya/:slug",
};
