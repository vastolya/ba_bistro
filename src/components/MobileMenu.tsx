"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { nav, shortAddress, site } from "@/content/site";
import { GoalLink } from "./GoalLink";
import { NavLink } from "./NavLink";
import { VisitLink } from "./VisitLink";
import { UNDERLINES } from "./underlines";

/**
 * Мобильное меню: бургер из трёх волнистых линий превращается в крестик, панель выезжает справа на весь экран,
 * пункты въезжают следом лесенкой, внизу — телефон, адрес и часы, из-за края выходит Ба.
 * Панель лежит внутри шапки ниже её содержимого (z-index −1), поэтому логотип и крестик остаются поверх.
 * Закрывается крестиком, Escape, переходом по ссылке и сменой страницы; пока открыто — страница не прокручивается.
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // Сменилась страница — меню закрываем (переход по ссылке внутри меню).
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.classList.add("menu-open");
    // фокус — на первый пункт, когда панель уже начала выезжать
    const focusTimer = setTimeout(() => firstLinkRef.current?.focus({ preventScroll: true }), 120);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("menu-open");
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="mobile-menu md:hidden" data-open={open}>
      <button
        ref={buttonRef}
        type="button"
        className="burger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="sr-only">{open ? "Закрыть меню" : "Открыть меню"}</span>
        {/* Три линии от руки; при открытии верхняя и нижняя складываются в крестик, средняя уходит. */}
        <svg aria-hidden viewBox="0 0 34 26">
          <path className="burger-top" d="M2 4.5c3.5-2.6 6.5 2.4 10 0s6.5-2.6 10 0 6.5 2 10-.4" />
          <path className="burger-mid" d="M2 13c3.5-2.4 6.5 2.6 10 .2s6.5-2.6 10 0 6.5 2.2 10-.2" />
          <path className="burger-bottom" d="M2 21.6c3.5-2.6 6.5 2.2 10-.1s6.5-2.4 10 0 6.5 2.3 10-.3" />
        </svg>
      </button>

      <div id={panelId} className="menu-panel" role="dialog" aria-modal="true" aria-label="Меню" inert={!open}>
        <nav aria-label="Мобильное меню">
          <ul className="menu-links">
            {nav.map((item, i) => (
              <li key={item.href} style={{ "--i": i } as CSSProperties}>
                <NavLink
                  ref={i === 0 ? firstLinkRef : undefined}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="menu-link"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                  <svg aria-hidden viewBox="0 0 100 12" preserveAspectRatio="none">
                    <path pathLength={1} d={UNDERLINES[i % UNDERLINES.length]} />
                  </svg>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="menu-footer" style={{ "--i": nav.length } as CSSProperties}>
          <VisitLink onClick={() => setOpen(false)} />
          <GoalLink goal="phone_click" href={`tel:${site.phone.tel}`} className="pill-button">
            {site.phone.display}
          </GoalLink>
          <p>{shortAddress}</p>
          <p>{site.hours.map((h) => `${h.label}: ${h.opens} – ${h.closes}`).join(", ")}</p>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element -- векторная иллюстрация */}
        <img className="menu-grandma" src="/illustrations/walking-grandma.svg" alt="" width={84} height={120} />
      </div>
    </div>
  );
}
