import Link from "next/link";
import { cacheLife } from "next/cache";
import { GoalLink } from "@/components/GoalLink";
import { HandUnderline } from "@/components/HandUnderline";
import { VisitLink } from "@/components/VisitLink";
import { shortAddress, site, yandexPlaceUrl } from "@/content/site";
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
  return (
    <footer className="finale screen" aria-labelledby="finale-title">
      <div className="finale-info">
        <section className="finale-col" aria-labelledby="finale-when">
          <h3 id="finale-when" className="finale-label">когда</h3>
          {site.hours.map((h) => (
            <div key={h.label} className="finale-hours">
              <p className="finale-days">{h.label}</p>
              <p className="finale-time">
                {h.opens} – {h.closes}
              </p>
            </div>
          ))}
          <OpenStatus className="finale-status" />
        </section>

        <section className="finale-col" aria-labelledby="finale-where">
          <h3 id="finale-where" className="finale-label">где</h3>
          <address className="finale-address">
            <GoalLink goal="map_open" href={yandexPlaceUrl} target="_blank" rel="noopener" className="underline underline-offset-4">
              {shortAddress}
            </GoalLink>
          </address>
          <p className="finale-links">
            <VisitLink light />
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
          </p>
        </section>

        <nav className="finale-meta" aria-label="Партнёрам, карьера и документы">
          <Link href="/partneram">Партнёрам</Link>
          <Link href="/rabota">Карьера</Link>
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
