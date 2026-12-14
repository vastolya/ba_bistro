import Link from "next/link";
import { HandUnderline } from "../HandUnderline";
import { getUpcomingEvents } from "@/content/events";
import { EventCard } from "../EventCard";
import { Illustration } from "../Illustration";

const MAX_EVENTS = 3;

/** Ширина сетки под число событий: одно — узкая колонка, два — в ряд, три — тремя колонками. */
const gridByCount: Record<number, string> = {
  1: "sm:mx-auto sm:max-w-[48rem]",
  2: "lg:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
};

/** Блок «Что будет у Ба» на главной: ближайшие события. Нет анонсов — нет блока. */
export async function EventsBlock() {
  const events = (await getUpcomingEvents()).slice(0, MAX_EVENTS);
  if (events.length === 0) return null;

  return (
    <section aria-labelledby="events-title" className="screen bg-cream-3 px-4 py-16 sm:px-8 md:py-20">
      <div className="mx-auto w-full max-w-[85rem]">
        <header className="relative mb-10 text-center md:mb-14">
          <h2 id="events-title" className="home-heading">Что будет у&nbsp;Ба</h2>
          <Link href="/sobytiya" className="hand-link mt-4">Все события<HandUnderline /></Link>
          <Illustration
            name="two-characters-with-plate"
            reveal
            className="absolute bottom-0 right-0 hidden w-40 md:block lg:w-52"
          />
        </header>

        {/* На телефоне — лента со свайпом; шире — сетка. */}
        <ol
          className={`-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:gap-5 sm:overflow-visible sm:px-0 ${gridByCount[events.length]}`}
        >
          {events.map((event) => (
            <li key={event.slug} className="w-[85%] shrink-0 snap-start sm:w-auto">
              <EventCard event={event} layout={events.length < MAX_EVENTS ? "row" : "column"} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
