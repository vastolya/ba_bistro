import Link from "next/link";
import { site } from "@/content/site";
import { GoalLink } from "./GoalLink";
import { HeaderNav } from "./HeaderNav";
import { MobileMenu } from "./MobileMenu";

/* Цвет шапки — currentColor: на страницах тёмный по светлому, на главной белый поверх обложки (home.css). */
export function SiteHeader() {
  return (
    <header className="site-header relative z-20 border-b border-mist-2 bg-paper text-ink">
      <div className="container-ba grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-6 min-[56rem]:gap-8">
        <Link href="/" className="justify-self-start" aria-label="БА — на главную">
          {/* Логотип маской, чтобы красился цветом шапки: на телефоне — персонаж («Ба logo 0»), шире — надпись «БА». */}
          <span aria-hidden className="brand-mascot block h-14 w-[45px] bg-current md:hidden" />
          <span aria-hidden className="brand-mark hidden h-10 w-[66px] bg-current md:block" />
        </Link>

        <nav aria-label="Основное меню" className="hidden md:block">
          <HeaderNav />
        </nav>

        <div className="col-start-3 flex items-center justify-end gap-3">
          <GoalLink
            goal="phone_click"
            href={`tel:${site.phone.tel}`}
            className="pill-button hidden sm:inline-flex"
          >
            {site.phone.display}
          </GoalLink>

          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
