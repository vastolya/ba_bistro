import Link from "next/link";
import { HandUnderline } from "../HandUnderline";
import { getUpcomingEvents } from "@/content/events";
import { EventCard } from "../EventCard";
import { RunningChef } from "./RunningChef";
import { ChefRunner } from "./ChefRunner";
import { EventsSlider } from "./EventsSlider";

/** На главной — два ближайших события; остальные — на афише /sobytiya. */
const MAX_EVENTS = 2;
/** Колонок в сетке (как у галереи): свободная ячейка достаётся повару со ссылкой «Все события». */
const COLUMNS = 3;

/**
 * Блок «Что будет у Ба» на главной: ближайшие события. Нет анонсов — нет блока.
 * Сетка рифмуется с галереей выше на странице: та же ширина, поля, шаг и колонка в треть, фото 4:5 (см. .events в home.css).
 * Событий меньше трёх, поэтому свободную ячейку занимает повар со ссылкой «Все события»;
 * на узких экранах ссылка стоит под сеткой.
 */
export async function EventsBlock() {
  const events = (await getUpcomingEvents()).slice(0, MAX_EVENTS);
  if (events.length === 0) return null;
  const hasSpare = events.length < COLUMNS;

  const allLink = (
    <Link href="/sobytiya" className="hand-link">
      Все события
      <HandUnderline />
    </Link>
  );

  return (
    <section aria-labelledby="events-title" className={`events screen${hasSpare ? " has-spare" : ""}`}>
      <h2 id="events-title" className="home-heading">Что будет у&nbsp;Ба</h2>

      <EventsSlider>
        {events.map((event) => (
          <li key={event.slug} className="events-item">
            <EventCard event={event} compact />
          </li>
        ))}
        {hasSpare && (
          <li className="events-spare">
            {/* Повар и ссылка — раздельно: повар бежит на месте при наведении и убегает по клику,
                у ссылки — своё наведение (новая линия от руки). */}
            <ChefRunner>
              {/* Появление при прокрутке — на обёртке, а не на поваре: иначе его translate перебил бы бег. */}
              <span className="running-chef-track reveal-on-scroll">
                <RunningChef className="w-28 lg:w-32" />
              </span>
            </ChefRunner>
            {allLink}
          </li>
        )}
      </EventsSlider>

      <div className="events-after">{allLink}</div>
    </section>
  );
}
