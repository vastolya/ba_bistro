import { cacheLife, cacheTag } from "next/cache";
import { events, type BaEvent } from "./events-data";

export type { BaEvent };

export async function getAllEvents(): Promise<BaEvent[]> {
  "use cache";
  cacheTag("events");
  return [...events].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function getUpcomingEvents(): Promise<BaEvent[]> {
  "use cache";
  cacheTag("events");
  cacheLife("hours");
  const now = Date.now();
  return (await getAllEvents()).filter((e) => Date.parse(e.endsAt ?? e.startsAt) >= now);
}

export async function getEvent(slug: string): Promise<BaEvent | undefined> {
  return (await getAllEvents()).find((e) => e.slug === slug);
}

const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Barnaul",
});

export const formatEventDate = (iso: string) => dateFormat.format(new Date(iso));

const dayFormat = new Intl.DateTimeFormat("ru-RU", { day: "2-digit", timeZone: "Asia/Barnaul" });

/** День месяца двумя цифрами («05») — крупная цифра на карточке события. */
export const formatEventDay = (iso: string) => dayFormat.format(new Date(iso));

const partsFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Barnaul",
});

const parts = (iso: string) => {
  const p = Object.fromEntries(partsFormat.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { day: p.day, month: p.month, weekday: p.weekday, time: `${p.hour}:${p.minute}` };
};

/**
 * Дата события по частям — для афиши: крупная цифра дня, месяц, день недели и время.
 * until — когда заканчивается: время, если событие кончается в ту же ночь (до 12 часов),
 * иначе дата («14 марта»).
 */
export function eventWhen(startsAt: string, endsAt?: string) {
  const start = parts(startsAt);
  let until: string | undefined;
  if (endsAt) {
    const end = parts(endsAt);
    const hours = (Date.parse(endsAt) - Date.parse(startsAt)) / 36e5;
    until = hours <= 12 ? end.time : `${end.day} ${end.month}`;
  }
  return { ...start, until };
}
