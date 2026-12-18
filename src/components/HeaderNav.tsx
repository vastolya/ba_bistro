"use client";

import { NavLink } from "./NavLink";
import { usePathname } from "next/navigation";
import { nav } from "@/content/site";
import { UNDERLINES } from "./underlines";

/** Пункты меню рукописным Valera; текущий раздел подчёркнут линией от руки. */
export function HeaderNav({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  if (variant === "mobile") {
    return (
      <>
        {nav.map((item) => (
          <li key={item.href}>
            <NavLink
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className="block rounded-lg px-3 py-2 font-hand text-[1.625rem] leading-tight hover:bg-cream-3 aria-[current=page]:bg-cream-3"
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </>
    );
  }

  return (
    <ul className="flex items-center gap-7 font-hand text-[1.375rem] leading-none">
      {nav.map((item, i) => (
        <li key={item.href}>
          <NavLink
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className="nav-underline inline-block pt-2"
          >
            {item.label}
            <svg aria-hidden viewBox="0 0 100 12" preserveAspectRatio="none">
              <path pathLength={1} d={UNDERLINES[i % UNDERLINES.length]} />
            </svg>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
