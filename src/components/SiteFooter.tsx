import Link from "next/link";
import { NavLink } from "./NavLink";
import { fullAddress, nav, secondaryNav, site, yandexRouteUrl } from "@/content/site";
import { GoalLink } from "./GoalLink";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="container-ba grid gap-10 py-12 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p className="title-kicker">Ба ждёт, всё готово!</p>
          <address className="mt-4 text-small not-italic text-paper/70">{fullAddress}</address>
          <p className="mt-2 text-small text-paper/70">
            {site.hours.map((h) => `${h.label}: ${h.opens} – ${h.closes}`).join(", ")}
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-small">
            <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="underline underline-offset-4">
              {site.phone.display}
            </GoalLink>
            <GoalLink goal="route_click" href={yandexRouteUrl} target="_blank" rel="noopener" className="underline underline-offset-4">
              Построить маршрут
            </GoalLink>
            <GoalLink goal="messenger_click" href={site.telegram} target="_blank" rel="noopener" className="underline underline-offset-4">
              Telegram
            </GoalLink>
            <GoalLink goal="messenger_click" href={site.max} target="_blank" rel="noopener" className="underline underline-offset-4">
              MAX
            </GoalLink>
            <GoalLink goal="messenger_click" href={site.whatsapp} target="_blank" rel="noopener" className="underline underline-offset-4">
              WhatsApp
            </GoalLink>
          </div>
        </div>

        <nav aria-label="Разделы сайта">
          <ul className="grid gap-2 text-small uppercase tracking-wide">
            <li><Link href="/" className="hover:opacity-60">Главная</Link></li>
            {[...nav, ...secondaryNav].map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className="hover:opacity-60">{item.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-caption text-paper/60">
          <p>{site.legalName}</p>
          {site.inn && <p>ИНН {site.inn}</p>}
          {site.ogrn && <p>ОГРН {site.ogrn}</p>}
          <ul className="mt-4 grid gap-2">
            <li><Link href="/politika" className="underline underline-offset-4">Политика обработки персональных данных</Link></li>
            <li><Link href="/soglasie" className="underline underline-offset-4">Согласие на обработку персональных данных</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
