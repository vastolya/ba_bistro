import type { MetadataRoute } from "next";
import { getAllEvents } from "@/content/events";
import { eventsEnabled } from "@/content/site";
import { absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/kak-najti"), changeFrequency: "yearly", priority: 0.8 },
    ...(eventsEnabled ? [{ url: absoluteUrl("/sobytiya"), changeFrequency: "weekly" as const, priority: 0.7 }] : []),
    { url: absoluteUrl("/partneram"), changeFrequency: "yearly", priority: 0.6 },
    { url: absoluteUrl("/rabota"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/politika"), changeFrequency: "yearly", priority: 0.1 },
    { url: absoluteUrl("/soglasie"), changeFrequency: "yearly", priority: 0.1 },
  ];
  if (!eventsEnabled) return pages;
  const events = (await getAllEvents())
    .filter((event) => !event.demo)
    .map((event) => ({
      url: absoluteUrl(`/sobytiya/${event.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.5,
      images: [absoluteUrl(event.image.src)],
    }));
  return [...pages, ...events];
}
