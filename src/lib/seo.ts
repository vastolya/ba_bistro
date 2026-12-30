import type { Metadata } from "next";
import { fullAddress, menuPdf, site, yandexPlaceUrl } from "@/content/site";
import type { BaEvent } from "@/content/events";

export const absoluteUrl = (path = "/") => new URL(path, site.url).toString();

/** Картинка для соцсетей и мессенджеров: public/images/og/<name>.jpg, 1200×630. */
export const ogImage = (name: string, alt: string) => ({ url: `/images/og/${name}.jpg`, width: 1200, height: 630, alt });

const defaultOgImage = ogImage("home", "БА — ресторан на курорте Манжерок");

/** Метаданные страницы: title, description, canonical и Open Graph — по таблице из seo-strategy.md. */
export function pageMetadata({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; width: number; height: number; alt: string };
}): Metadata {
  const og = image ?? defaultOgImage;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "ru_RU",
      siteName: "БА — ресторан в Манжероке",
      url: path,
      title,
      description,
      images: [og],
    },
    twitter: { card: "summary_large_image", title, description, images: [og.url] },
  };
}

const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: site.address.street,
  addressLocality: site.address.locality,
  addressRegion: site.address.region,
  postalCode: site.address.postalCode,
  addressCountry: site.address.country,
};

/** Ресторан — главная. На «Как найти» он же вложен в ContactPage (тот же @id). */
export function restaurantJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": absoluteUrl("/#restaurant"),
    name: site.name,
    alternateName: "БА — ресторан в Манжероке",
    description: site.positioning,
    url: absoluteUrl("/"),
    telephone: site.phone.tel,
    email: site.email,
    image: [absoluteUrl("/images/winter-1696.webp"), absoluteUrl("/images/event-dj-1200.webp")],
    logo: absoluteUrl("/icon.svg"),
    address: postalAddress,
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lon },
    hasMap: yandexPlaceUrl,
    servesCuisine: site.cuisine,
    priceRange: site.priceRange,
    hasMenu: absoluteUrl(menuPdf),
    acceptsReservations: false, // брони нет: гости просто приезжают
    openingHoursSpecification: site.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => `https://schema.org/${dayNames[d]}`),
      opens: h.opens,
      closes: h.closes,
    })),
    ...(site.social.length ? { sameAs: site.social } : {}),
  };
}

/** Страница контактов — «Как найти». Название и описание — те же, что в метатегах страницы. */
export function contactPageJsonLd({ name, description, path }: { name: string; description: string; path: string }) {
  const { "@context": context, ...restaurant } = restaurantJsonLd();
  return {
    "@context": context,
    "@type": "ContactPage",
    "@id": absoluteUrl(`${path}#contactpage`),
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: "ru-RU",
    mainEntity: restaurant,
  };
}

const dayNames: Record<string, string> = {
  Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday",
};

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: "БА by White Rabbit Family",
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon.svg"),
    ...(site.legalName ? { legalName: site.legalName } : {}),
    address: { ...postalAddress, streetAddress: fullAddress },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  const all = [{ name: "Главная", path: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function eventJsonLd(event: BaEvent) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.summary,
    startDate: event.startsAt,
    ...(event.endsAt ? { endDate: event.endsAt } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: [absoluteUrl(event.image.src)],
    url: absoluteUrl(`/sobytiya/${event.slug}`),
    location: {
      "@type": "Restaurant",
      name: site.name,
      address: postalAddress,
    },
    organizer: { "@type": "Organization", name: site.name, url: absoluteUrl("/") },
  };
}
