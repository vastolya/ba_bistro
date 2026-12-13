import { PageHero } from "@/components/PageHero";
import { EventCard } from "@/components/EventCard";
import { getUpcomingEvents } from "@/content/events";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "События в ресторане БА в Манжероке — афиша",
  description: "Праздники, вечеринки с диджеем и сезонные события в ресторане БА на курорте Манжерок.",
  path: "/sobytiya",
});

export default async function EventsPage() {
  const events = await getUpcomingEvents();
  return (
    <main>
      <PageHero
        crumbs={[{ name: "События", path: "/sobytiya" }]}
        kicker="Что будет у Ба"
        title="События"
        illustration="sleeping-grandma"
      />
      {/* Кремовый фон — чтобы белые карточки читались как карточки (как в блоке на главной). */}
      <section aria-label="Афиша" className="bg-cream-3 px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-[85rem]">
          {events.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.slug} event={event} headingLevel="h2" />
              ))}
            </div>
          ) : (
            <p className="title-kicker">
              Ба пока отдыхает — новые события скоро. Приходите просто поесть!
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
