/* eslint-disable @next/next/no-img-element -- обложки событий уже в webp; линии от руки — SVG */
import Link from "next/link";
import { GoalLink } from "@/components/GoalLink";
import { HandUnderline } from "@/components/HandUnderline";
import { Illustration } from "@/components/Illustration";
import { JsonLd } from "@/components/JsonLd";
import { eventWhen, getUpcomingEvents, type BaEvent } from "@/content/events";
import { menuPdf, site } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import "./sobytiya.css";

export const metadata = pageMetadata({
  title: "События в ресторане БА в Манжероке — афиша",
  description: "Праздники, вечеринки с диджеем и сезонные события в ресторане БА на курорте Манжерок.",
  path: "/sobytiya",
});

const crumbs = [{ name: "События", path: "/sobytiya" }];

/**
 * Афиша — в языке главной: рукописный заголовок по центру с овалом от руки, события крупными рядами
 * («плакатами»), ряды чередуются и связаны линией от руки; в конце — «можно и без повода».
 * Клик по событию открывает его модалкой (перехват @modal/(.)sobytiya/[slug]), как на главной.
 */
export default async function EventsPage() {
  const events = await getUpcomingEvents();
  return (
    <main className="afisha">
      <header className="afisha-intro">
        <nav aria-label="Хлебные крошки" className="afisha-crumbs">
          <ol>
            <li><Link href="/">Главная</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page">События</li>
          </ol>
        </nav>

        <p className="afisha-kicker">Афиша ресторана Ба</p>
        <h1 className="afisha-title">
          Что будет{" "}
          <span>
            у&nbsp;Ба
            <img src="/images/welcome-circle.svg" alt="" width={2461} height={421} />
          </span>
        </h1>
        <p className="afisha-lead">
          Праздники, вечера с&nbsp;диджеем и&nbsp;всё, ради чего стоит спуститься с&nbsp;горы пораньше.
          Нажмите на&nbsp;событие&nbsp;— там программа, вход и&nbsp;запись.
        </p>
        <Illustration name="two-characters-with-plate" priority className="afisha-intro-drawing" />
      </header>

      {events.length ? (
        <ol className="afisha-list" aria-label="Ближайшие события">
          {events.map((event, i) => (
            <li key={event.slug} className="afisha-item">
              {i > 0 && <Illustration name="connector-curve" reveal className="afisha-connector" />}
              <AfishaEvent event={event} />
            </li>
          ))}
        </ol>
      ) : (
        <section className="afisha-empty" aria-label="Афиша пуста">
          <Illustration name="sleeping-grandma" className="afisha-empty-drawing" />
          <p className="afisha-kicker">Ба пока отдыхает — новые события скоро.</p>
        </section>
      )}

      <section className="afisha-outro" aria-labelledby="afisha-outro-title">
        <Illustration name="walking-grandma" reveal className="afisha-outro-drawing" />
        <h2 id="afisha-outro-title" className="afisha-outro-title">А&nbsp;можно и&nbsp;без повода</h2>
        <p className="afisha-lead">Котлетки на&nbsp;гриле у&nbsp;Ба&nbsp;— каждый день, без записи.</p>
        <p className="afisha-outro-links">
          <a href={menuPdf} target="_blank" rel="noopener" className="hand-link">
            Меню
            <HandUnderline />
          </a>
          <Link href="/kak-najti" className="hand-link">
            Как найти
            <HandUnderline />
          </Link>
        </p>
      </section>

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </main>
  );
}

/**
 * Событие на афише: фото 4:5 чуть наискось, рядом — крупная рукописная цифра дня (при наведении
 * её обводит круг от руки), месяц, день недели и время, название, анонс, вход, «Подробнее» и запись.
 */
function AfishaEvent({ event }: { event: BaEvent }) {
  const when = eventWhen(event.startsAt, event.endsAt);
  const href = `/sobytiya/${event.slug}`;
  return (
    <article className="afisha-event" data-hand-trigger>
      {/* Дубль ссылки из заголовка — для клика по фото; скринридеру и клавиатуре хватает заголовка. */}
      <Link href={href} className="afisha-photo" tabIndex={-1} aria-hidden="true">
        <img
          src={event.image.src}
          alt=""
          width={event.image.width}
          height={event.image.height}
          loading="lazy"
          decoding="async"
        />
      </Link>

      <div className="afisha-text">
        <p className="afisha-date">
          <time dateTime={event.startsAt}>
            <span className="afisha-day">
              {when.day}
              <img src="/images/dish-circle.svg" alt="" width={2461} height={582} />
            </span>
            <span className="afisha-month">
              {when.month}
              <small>
                {when.weekday}, {when.time}
                {when.until && <> — до&nbsp;{when.until}</>}
              </small>
            </span>
          </time>
        </p>

        <h2 className="afisha-name">
          <Link href={href}>{event.title}</Link>
        </h2>
        <p className="afisha-summary">{event.summary}</p>
        <p className="afisha-entry">
          <span>Вход</span> {event.entry}
        </p>

        <div className="afisha-actions">
          <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="hand-button">
            Записаться
          </GoalLink>
          <Link href={href} className="hand-link" aria-label={`Подробнее: ${event.title}`}>
            Подробнее <span className="afisha-arrow" aria-hidden="true">→</span>
            <HandUnderline />
          </Link>
        </div>
      </div>
    </article>
  );
}
