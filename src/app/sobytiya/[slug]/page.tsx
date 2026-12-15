import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { EventBody } from "@/components/EventBody";
import { JsonLd } from "@/components/JsonLd";
import { formatEventDate, getAllEvents, getEvent } from "@/content/events";
import { eventJsonLd, pageMetadata } from "@/lib/seo";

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

/**
 * Страница события — у каждого события свой адрес для поиска и прямых ссылок.
 * При переходе по карточке внутри сайта этот адрес перехватывает @modal/(.)sobytiya/[slug]
 * и показывает событие модалкой поверх текущей страницы; при прямом заходе и обновлении — эта страница.
 */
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
        <div className="mx-auto max-w-[85rem]">
          <EventBody event={event} />
        </div>
      </article>
      {!event.demo && <JsonLd data={eventJsonLd(event)} />}
    </main>
  );
}
