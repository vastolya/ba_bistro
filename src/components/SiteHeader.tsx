import Link from "next/link";
import { nav, site } from "@/content/site";
import { GoalLink } from "./GoalLink";

export function SiteHeader() {
  return (
    <header className="relative z-20 border-b border-mist-2 bg-paper">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-6 px-4 sm:px-8">
        <Link href="/" className="shrink-0" aria-label="БА — на главную">
          {/* eslint-disable-next-line @next/next/no-img-element -- векторный логотип, оптимизатор не нужен */}
          <img src="/brand/logo-1.svg" alt="" width={469} height={296} className="h-10 w-auto" />
        </Link>

        <nav aria-label="Основное меню" className="ml-auto hidden md:block">
          <ul className="flex items-center gap-6 text-small font-medium uppercase tracking-wide">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="py-2 transition-opacity hover:opacity-60">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <GoalLink
          goal="phone_click"
          href={`tel:${site.phone.tel}`}
          className="ml-auto hidden rounded-full border border-ink px-4 py-2 text-small font-medium whitespace-nowrap transition-colors hover:bg-ink hover:text-paper sm:inline-block md:ml-0"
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
            <ul className="grid gap-1 text-body font-medium uppercase">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="block rounded-lg px-3 py-3 hover:bg-cream-3">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="mt-2 border-t border-mist pt-3">
                <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="block px-3 py-2">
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
