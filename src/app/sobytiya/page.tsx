/* eslint-disable @next/next/no-img-element -- овал от руки — SVG */
import { EventCard } from "@/components/EventCard";
import { HandUnderline } from "@/components/HandUnderline";
import { Illustration } from "@/components/Illustration";
import { JsonLd } from "@/components/JsonLd";
import { VisitLink } from "@/components/VisitLink";
import { getUpcomingEvents } from "@/content/events";
import { menuPdf } from "@/content/site";
import { breadcrumbJsonLd, ogImage, pageMetadata } from "@/lib/seo";
import "./sobytiya.css";

export const metadata = pageMetadata({
  title: "События в ресторане БА на курорте Манжерок — афиша мероприятий",
  description: "Афиша мероприятий в ресторане БА на курорте Манжерок: праздники, вечеринки с диджеем и сезонные события.",
  path: "/sobytiya",
  image: ogImage("sobytiya", "События в ресторане БА"),
});

const crumbs = [{ name: "События", path: "/sobytiya" }];

/**
 * Афиша — в языке главной: рукописный заголовок по центру с овалом от руки, события — те же карточки,
 * что в блоке «Что будет у Ба» на главной (EventCard compact, сетка галереи); в конце — «можно и без повода».
 * Клик по событию открывает его модалкой (перехват @modal/(.)sobytiya/[slug]), как на главной.
 */
export default async function EventsPage() {
  const events = await getUpcomingEvents();
  return (
    <main className="afisha">
      <header className="afisha-intro">
        <p className="afisha-kicker">Афиша ресторана Ба</p>
        <h1 className="afisha-title">
          Что будет{" "}
          <span>
            у&nbsp;Ба
            <img src="/images/welcome-circle.svg" alt="" width={2461} height={421} />
          </span>
        </h1>
        <p className="afisha-lead">
          Праздники, вечера с&nbsp;диджеем и&nbsp;всё, ради чего стоит задержаться на&nbsp;горе.
          Нажмите на&nbsp;событие&nbsp;— там программа и&nbsp;условия входа.
        </p>
        <Illustration name="two-characters-with-plate" priority className="afisha-intro-drawing" />
      </header>

      {events.length ? (
        <ol className="afisha-list" aria-label="Ближайшие события">
          {events.map((event) => (
            <li key={event.slug} className="afisha-item">
              <EventCard event={event} compact headingLevel="h2" />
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
        <p className="afisha-lead">Котлетки Вагю на&nbsp;гриле у&nbsp;Ба&nbsp;— каждый день, без записи.</p>
        <p className="afisha-outro-links">
          <a href={menuPdf} target="_blank" rel="noopener" className="hand-link">
            Меню
            <HandUnderline />
          </a>
          <VisitLink />
        </p>
      </section>

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </main>
  );
}

