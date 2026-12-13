import Link from "next/link";
import { site } from "@/content/site";
import { GoalLink } from "./GoalLink";
import { HeaderNav } from "./HeaderNav";

export function SiteHeader() {
  return (
    <header className="relative z-20 border-b border-mist-2 bg-paper">
      <div className="mx-auto flex h-20 max-w-[90rem] items-center gap-8 px-4 sm:px-8">
        <Link href="/" className="shrink-0" aria-label="БА — на главную">
          {/* eslint-disable-next-line @next/next/no-img-element -- векторный логотип, оптимизатор не нужен */}
          <img src="/brand/logo-1.svg" alt="" width={469} height={296} className="h-11 w-auto" />
        </Link>

        <nav aria-label="Основное меню" className="ml-auto hidden md:block">
          <HeaderNav variant="desktop" />
        </nav>

        {/* Та же контрастная кнопка, что на странице франшизы, чуть компактнее. */}
        <GoalLink
          goal="phone_click"
          href={`tel:${site.phone.tel}`}
          className="hand-button ml-auto hidden whitespace-nowrap text-[1.125rem]! sm:inline-flex md:ml-0"
        >
          {site.phone.display}
        </GoalLink>

        {/* Мобильное меню без JS: <details> работает и до гидратации. */}
        <details className="group relative ml-auto md:hidden sm:ml-0">
          <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-ink [&::-webkit-details-marker]:hidden">
            <span className="sr-only">Открыть меню</span>
            <span aria-hidden className="block h-0.5 w-5 bg-ink shadow-[0_-6px_0_var(--color-ink),0_6px_0_var(--color-ink)] group-open:shadow-none group-open:rotate-45 transition-transform" />
          </summary>
          <nav aria-label="Мобильное меню" className="absolute right-0 top-14 w-64 rounded-2xl border border-mist bg-paper p-4 shadow-lg">
            <ul className="grid gap-1">
              <HeaderNav variant="mobile" />
              <li className="mt-3 border-t border-mist pt-4 text-center">
                <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="hand-button text-[1.125rem]!">
                  {site.phone.display}
                </GoalLink>
              </li>
            </ul>
          </nav>
        </details>
      </div>
    </header>
  );
}
