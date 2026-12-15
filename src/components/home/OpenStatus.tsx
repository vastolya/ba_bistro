"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";

/** Ресторан в Республике Алтай: часы считаем по местному времени, а не по часам гостя. */
const TIME_ZONE = "Asia/Barnaul";
const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const WEEKDAY: Record<string, (typeof DAYS)[number]> = {
  Mon: "Mo", Tue: "Tu", Wed: "We", Thu: "Th", Fri: "Fr", Sat: "Sa", Sun: "Su",
};

type Status = { open: boolean; text: string } | null;

const hoursFor = (day: (typeof DAYS)[number]) =>
  site.hours.find((h) => (h.days as readonly string[]).includes(day));

/** Строка-ключ, чтобы useSyncExternalStore сравнивал снимки по значению. */
function readStatus(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const today = WEEKDAY[part("weekday")];
  const now = `${part("hour")}:${part("minute")}`;
  const hours = today && hoursFor(today);
  // Режим дня неизвестен (в site.ts пока только будни) — молчим, а не пишем «закрыто».
  if (!hours) return "";
  if (now < hours.opens) return `0|Откроемся в ${hours.opens}`;
  if (now < hours.closes) return `1|Сейчас открыто, до ${hours.closes}`;
  const tomorrow = hoursFor(DAYS[(DAYS.indexOf(today) + 1) % 7]);
  return tomorrow ? `0|Откроемся завтра в ${tomorrow.opens}` : "";
}

const subscribe = (onChange: () => void) => {
  const timer = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(timer);
};

function parse(key: string): Status {
  if (!key) return null;
  const [open, text] = key.split("|");
  return { open: open === "1", text };
}

/**
 * Живая строка в облаке Ба: открыто ли сейчас. Только на клиенте (на сервере время другое),
 * поэтому до гидратации её нет — место под неё в облаке зарезервировано вёрсткой.
 */
export function OpenStatus({ className = "" }: { className?: string }) {
  const status = parse(useSyncExternalStore(subscribe, readStatus, () => ""));
  if (!status) return null;
  return (
    <p className={`${className} ${status.open ? "is-open" : ""}`}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10.5 3.2c4 .1 6.6 3 6.4 6.9-.2 3.8-3.2 6.5-6.9 6.4-3.8-.1-6.6-3.1-6.4-6.8.2-3.9 3.4-6.6 7.5-6.2" />
      </svg>
      {status.text}
    </p>
  );
}
