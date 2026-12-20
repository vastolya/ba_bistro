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
 * Финал главной — он же подвал. Рифмуется с обложкой: там «Ба, мне три!», здесь Ба отвечает —
 * рукописное «Ба ждёт» и лыжник из логотипа.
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
            <GoalLink goal="messenger_click" href={site.max} target="_blank" rel="noopener" className="hand-link">
              MAX
              <HandUnderline />
            </GoalLink>
            <GoalLink goal="messenger_click" href={site.whatsapp} target="_blank" rel="noopener" className="hand-link">
              WhatsApp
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

      {/* «Ба ждёт» и лыжник из логотипа; восклицательный знак — скрытым текстом для чтения. */}
      <div className="finale-bottom">
        <h2 id="finale-title" className="finale-title">
          Ба ждёт<span className="visually-hidden">!</span>
        </h2>
        <div className="finale-ba" aria-hidden="true">
          <span className="finale-grandma" />
        </div>
      </div>
    </footer>
  );
}
