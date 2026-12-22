/* eslint-disable @next/next/no-img-element -- обложки событий уже в webp */
import { GoalLink } from "./GoalLink";
import { formatEventDate, type BaEvent } from "@/content/events";
import { site } from "@/content/site";

type Props = {
  event: BaEvent;
  /**
   * page — текст и фото в две колонки (страница события);
   * modal — только текст, плотнее (фото — у самой модалки); «Когда / Вход» и кнопка прижаты к низу колонки.
   */
  variant?: "page" | "modal";
};

/** Содержимое события: описание, когда и вход, запись по телефону. Общее для страницы /sobytiya/[slug] и модалки. */
export function EventBody({ event, variant = "page" }: Props) {
  const modal = variant === "modal";
  const details = (
    <div className={modal ? "flex flex-1 flex-col gap-3 text-base text-ink-soft" : "grid content-start gap-4 text-[1.125rem]"}>
      {event.body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {/* в модалке mt-auto уводит блок вниз: пустота остаётся между текстом и ним, а не под кнопкой */}
      <div className={`grid gap-5 ${modal ? "mt-auto pt-5" : "mt-5"}`}>
        <dl className="event-details text-body text-ink">
          <div>
            <dt>Когда</dt>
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
            <dt>Вход</dt>
            <dd>{event.entry}</dd>
          </div>
        </dl>
        <div className="flex items-end justify-between gap-4">
          <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="pill-button pill-button-dark">
            Записаться по телефону
          </GoalLink>
          {/* бабушка уже идёт к Ба — подмигивание к кнопке записи */}
          <img
            src="/illustrations/walking-grandma.svg"
            alt=""
            width={84}
            height={120}
            className="event-details-doodle"
          />
        </div>
      </div>
    </div>
  );

  if (modal) return details;

  return (
    <div className="grid gap-10 md:grid-cols-[1.2fr_1fr]">
      {details}
      <img
        src={event.image.src}
        alt={event.image.alt}
        width={event.image.width}
        height={event.image.height}
        className="w-full rotate-[1.2deg] object-cover shadow-[0_.75rem_2rem_-.75rem_rgb(31_31_31/.35)]"
      />
    </div>
  );
}
