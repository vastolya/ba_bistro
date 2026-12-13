"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav } from "@/content/site";

/** Пункты меню рукописным Valera; текущий раздел подчёркнут линией от руки. */
export function HeaderNav({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  if (variant === "mobile") {
    return (
      <>
        {nav.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className="block rounded-lg px-3 py-2 font-hand text-[1.625rem] leading-tight hover:bg-cream-3 aria-[current=page]:bg-cream-3"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </>
    );
  }

  return (
    <ul className="flex items-center gap-7 font-hand text-[1.375rem] leading-none">
      {nav.map((item, i) => (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className="nav-underline inline-block pt-2"
          >
            {item.label}
            <svg aria-hidden viewBox="0 0 100 12" preserveAspectRatio="none">
              <path pathLength={1} d={UNDERLINES[i % UNDERLINES.length]} />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/*
 * Линии от руки под пунктами меню — у каждого своя. viewBox 0 0 100 12, растягиваются по ширине слова.
 * Порядок совпадает с nav: Меню, Как найти, События, Партнёрам, Франшиза.
 */
const UNDERLINES = [
  // лёгкая волна с подхватом на конце
  "M2 8.5C14 6.5 27 9.5 41 8S66 5 79 6.5C87 7.4 93 6 98 3",
  // росчерк туда и обратно
  "M3 6C26 4 55 3.6 96 4.2C74 6.4 44 8.4 14 10.4",
  // волнистая «пружинка»
  "M2 7C7 2.5 11 2.5 15 7S23 11.5 28 7 36 2.5 41 7 49 11.5 54 7 62 2.5 67 7 75 11.5 80 7 88 2.5 93 7C95 9 97 9 98 8",
  // линия с петелькой
  "M2 10.5C18 10 34 9.6 50 9.2C59 9 65.5 7.4 65 4.6C64.5 2.6 60.2 2.6 59.6 4.9C59 8.4 63.5 11.2 71 10.8C81 10.2 90 9.2 98 7.4",
  // свуш с повторным штрихом снизу
  "M4 4.5C25 8.5 58 9.5 97 5C80 7.8 52 11 20 10.2",
];
