/* eslint-disable @next/next/no-img-element -- обложки событий уже в webp */
import { notFound } from "next/navigation";
import { EventModal } from "@/components/EventModal";
import { EventBody } from "@/components/EventBody";
import { formatEventDate, getAllEvents, getEvent } from "@/content/events";

export async function generateStaticParams() {
  return (await getAllEvents()).map((event) => ({ slug: event.slug }));
}

/**
 * Событие модалкой: перехват /sobytiya/[slug] при переходе по карточке внутри сайта (с главной и с афиши).
 * Адрес в строке — тот же /sobytiya/[slug]; при прямом заходе и обновлении открывается полноценная
 * страница app/sobytiya/[slug] — она и индексируется.
 */
export default async function EventModalPage({ params }: PageProps<"/sobytiya/[slug]">) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  return (
    <EventModal label={event.title}>
      <img
        src={event.image.src}
        alt={event.image.alt}
        width={event.image.width}
        height={event.image.height}
        className="event-modal-photo"
      />
      <div className="event-modal-body">
        <p className="event-modal-date">
          <time dateTime={event.startsAt}>{formatEventDate(event.startsAt)}</time>
        </p>
        <h2 className="event-modal-title">{event.title}</h2>
        <p className="event-modal-lead">{event.summary}</p>
        <EventBody event={event} variant="modal" />
      </div>
    </EventModal>
  );
}
