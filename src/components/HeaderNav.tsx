"use client";

import { NavLink } from "./NavLink";
import { usePathname } from "next/navigation";
import { nav } from "@/content/site";
import { UNDERLINES } from "./underlines";

/** Пункты меню (десктоп) печатным Medeo; текущий раздел подчёркнут линией от руки. Телефон — MobileMenu. */
export function HeaderNav() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <ul className="flex items-center gap-4 whitespace-nowrap min-[56rem]:gap-10 text-[1.0625rem] leading-[1.2] font-medium">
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
