/* eslint-disable @next/next/no-img-element -- обложки событий уже в webp; из админки пойдут через next/image */
import Link from "next/link";
import { HandUnderline } from "./HandUnderline";
import { formatEventDate, formatEventDay, type BaEvent } from "@/content/events";

type Props = {
  event: BaEvent;
  /** row — фото слева (для одного-двух событий в ряд); column — фото сверху (для сетки). На телефоне всегда column. */
  layout?: "row" | "column";
  /** h2 — на странице афиши, h3 — внутри блока с собственным H2. */
  headingLevel?: "h2" | "h3";
};

/**
 * Карточка события: фото, дата, название, анонс, рукописная цифра дня и «Подробнее →».
 * Кликабельна вся карточка — ссылка в заголовке растянута на неё (after:inset-0).
 */
export function EventCard({ event, layout = "column", headingLevel = "h3" }: Props) {
  const Heading = headingLevel;
  const row = layout === "row";

  return (
    <article data-hand-trigger className={`group relative flex h-full flex-col overflow-hidden bg-paper ${row ? "sm:flex-row" : ""}`}>
      <div className={`shrink-0 overflow-hidden ${row ? "sm:w-[42%]" : ""}`}>
        <img
          src={event.image.src}
          alt={event.image.alt}
          width={event.image.width}
          height={event.image.height}
          loading="lazy"
          decoding="async"
          className={`aspect-[4/3] h-full w-full object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.04] ${row ? "sm:aspect-square" : ""}`}
        />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="label">
          <time dateTime={event.startsAt}>{formatEventDate(event.startsAt)}</time>
        </p>
        <Heading className="title-card mt-2">
          <Link href={`/sobytiya/${event.slug}`} className="after:absolute after:inset-0">
            {event.title}
          </Link>
        </Heading>
        <p className="mt-2 line-clamp-3 text-small">{event.summary}</p>

        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <EventDay iso={event.startsAt} />
          {/* Видимая «кнопка»; сама ссылка — в заголовке. */}
          <span className="hand-link whitespace-nowrap" aria-hidden="true">
            Подробнее{" "}
            <span className="inline-block transition-transform duration-300 ease-out-soft group-hover:translate-x-1.5">→</span>
            <HandUnderline />
          </span>
        </div>
      </div>
    </article>
  );
}

/** Крупная рукописная цифра дня; при наведении на карточку её обводит круг «от руки». */
function EventDay({ iso }: { iso: string }) {
  return (
    <p className="relative px-[.15em] font-hand text-[clamp(3rem,5vw,4.5rem)] leading-[.9]" aria-hidden="true">
      {formatEventDay(iso)}
      <img
        src="/images/dish-circle.svg"
        alt=""
        width={2461}
        height={582}
        className="pointer-events-none absolute -left-[10%] top-[4%] h-[92%] w-[118%] max-w-none rotate-[-4deg] opacity-0 transition-opacity duration-300 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
      />
    </p>
  );
}
