import Link from "next/link";
import { cacheLife } from "next/cache";
import { GoalLink } from "@/components/GoalLink";
import { HandUnderline } from "@/components/HandUnderline";
import { shortAddress, site, yandexRouteUrl } from "@/content/site";
import { OpenStatus } from "./OpenStatus";

/** Год для копирайта: при пререндере время «замораживать» нельзя, поэтому — кэш с ротацией. */
async function currentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

/**
 * Пар от котлет: три мягкие струйки поднимаются над пирогом и тают на уровне груди — до лица не доходят.
 * Своя сетка 692 × 1027 поверх рамки рисунка Ба (grandma.svg, 104,7 × 150,6): струйки — между руками, над краем блюда.
 */
function Steam() {
  return (
    <svg className="finale-steam" viewBox="0 0 692 1027" aria-hidden="true" focusable="false">
      <path d="M285 598c-16-20 16-34 0-54s16-34 0-54" />
      <path d="M345 592c-17-22 17-36 0-58s17-36 0-58" />
      <path d="M405 598c-16-20 16-34 0-54s16-34 0-54" />
    </svg>
  );
}

/**
 * Финал главной — он же подвал. Рифмуется с обложкой: там гигантское «Ба, мне три!» уходит за верх
 * кадра, здесь Ба отвечает — «Ба ждёт!» уходит за низ, а восклицательный знак — сама Ба с пирогом.
 * Над этим — три колонки на сетке галереи: когда, где, как связаться. Тёмный фон, как у мерча.
 * Общий SiteFooter на главной скрыт (home.css): всё, что в нём было, — здесь.
 */
export async function HomeFinale() {
  const year = await currentYear();
  const today = site.hours[0];
  return (
    <footer className="finale screen" aria-labelledby="finale-title">
      <div className="finale-info">
        <section className="finale-col" aria-labelledby="finale-when">
          <h3 id="finale-when" className="finale-label">когда</h3>
          {site.hours.map((h) => (
            <p key={h.label} className="finale-days">{h.label}</p>
          ))}
          <p className="finale-time">
            {today.opens} – {today.closes}
          </p>
          <OpenStatus className="finale-status" />
        </section>

        <section className="finale-col" aria-labelledby="finale-where">
          <h3 id="finale-where" className="finale-label">где</h3>
          <address className="finale-address">{shortAddress}</address>
          <p className="finale-links">
            <Link href="/kak-najti" className="hand-link">
              Как добраться
              <HandUnderline />
            </Link>
            <GoalLink goal="route_click" href={yandexRouteUrl} target="_blank" rel="noopener" className="hand-link">
              Маршрут
              <HandUnderline />
            </GoalLink>
          </p>
        </section>

        <section className="finale-col" aria-labelledby="finale-call">
          <h3 id="finale-call" className="finale-label">звоните</h3>
          <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="finale-phone">
            {site.phone.display}
          </GoalLink>
          <p className="finale-links">
            <GoalLink goal="messenger_click" href={site.telegram} target="_blank" rel="noopener" className="hand-link">
              Телеграм
              <HandUnderline />
            </GoalLink>
          </p>
        </section>

        <nav className="finale-meta" aria-label="Партнёрам, франшиза, работа и документы">
          <Link href="/partneram">Партнёрам</Link>
          <Link href="/franshiza">Франшиза</Link>
          <Link href="/rabota">Работа у нас</Link>
          <Link href="/politika">Политика обработки данных</Link>
          <Link href="/soglasie">Согласие на обработку данных</Link>
          <span>
            © {year} {site.legalName}
            {site.inn && <> · ИНН {site.inn}</>}
            {site.ogrn && <> · ОГРН {site.ogrn}</>}
          </span>
        </nav>
      </div>

      {/* Ба с пирогом — сама и есть «!» в конце фразы (для чтения знак оставлен скрытым текстом). */}
      <div className="finale-bottom">
        <h2 id="finale-title" className="finale-title">
          Ба ждёт<span className="visually-hidden">!</span>
        </h2>
        <div className="finale-ba" aria-hidden="true">
          <span className="finale-grandma" />
          <Steam />
        </div>
      </div>
    </footer>
  );
}
