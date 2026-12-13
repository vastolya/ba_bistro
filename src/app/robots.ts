import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/"] },
      // Clean-param понимает только Яндекс: склеивает адреса с метками в один.
      {
        userAgent: "Yandex",
        allow: "/",
        disallow: ["/api/"],
        other: {
          "Clean-param": "utm_source&utm_medium&utm_campaign&utm_content&utm_term&yclid&gclid&from",
        },
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
