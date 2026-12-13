/* eslint-disable @next/next/no-img-element -- обложки событий уже в webp */
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { GoalLink } from "@/components/GoalLink";
import { JsonLd } from "@/components/JsonLd";
import { formatEventDate, getAllEvents, getEvent } from "@/content/events";
import { eventJsonLd, pageMetadata } from "@/lib/seo";
import { site } from "@/content/site";
import { DemoBadge } from "@/components/DemoBadge";

export async function generateStaticParams() {
  return (await getAllEvents()).map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: PageProps<"/sobytiya/[slug]">) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return {};
  const metadata = pageMetadata({
    title: `${event.title} в ресторане БА, Манжерок — ${formatEventDate(event.startsAt)}`,
    description: event.summary,
    path: `/sobytiya/${event.slug}`,
    image: { url: event.image.src, width: event.image.width, height: event.image.height, alt: event.image.alt },
  });
  // Заглушки не должны попасть в поиск, даже если прототип окажется на боевом домене.
  return event.demo ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}

export default async function EventPage({ params }: PageProps<"/sobytiya/[slug]">) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  return (
    <main>
      <PageHero
        crumbs={[
          { name: "События", path: "/sobytiya" },
          { name: event.title, path: `/sobytiya/${event.slug}` },
        ]}
        kicker={formatEventDate(event.startsAt)}
        title={event.title}
        lead={<p>{event.summary}</p>}
      />
      <article className="px-4 pb-16 sm:px-8 md:pb-24">
        {event.demo && (
          <p className="mx-auto mb-8 flex max-w-[85rem] items-center gap-3 rounded-2xl border-2 border-dashed border-ink/40 p-4 text-small">
            <DemoBadge />
            Это демо-событие: название, даты, текст и фото — заглушки для показа вёрстки.
          </p>
        )}
        <div className="mx-auto grid max-w-[85rem] gap-10 md:grid-cols-[1.2fr_1fr]">
          <div className="grid content-start gap-4 text-[1.125rem]">
            {event.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <dl className="mt-4 grid gap-3 rounded-3xl bg-cream-3 p-6 text-body">
              <div>
                <dt className="label">Когда</dt>
                <dd>
                  <time dateTime={event.startsAt}>{formatEventDate(event.startsAt)}</time>
                  {event.endsAt && (
                    <>
                      {" — "}
                      <time dateTime={event.endsAt}>{formatEventDate(event.endsAt)}</time>
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt className="label">Вход</dt>
                <dd>{event.entry}</dd>
              </div>
            </dl>
            <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="hand-button mt-2 justify-self-start">
              Записаться по телефону
            </GoalLink>
          </div>
          <img
            src={event.image.src}
            alt={event.image.alt}
            width={event.image.width}
            height={event.image.height}
            className="w-full rounded-3xl object-cover"
          />
        </div>
      </article>
      {!event.demo && <JsonLd data={eventJsonLd(event)} />}
    </main>
  );
}
