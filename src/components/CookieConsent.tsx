"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { HandUnderline } from "./HandUnderline";

const KEY = "ba-cookie-consent";
type Choice = "all" | "necessary";

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};
const readChoice = () => localStorage.getItem(KEY) as Choice | null;

/**
 * Баннер согласия (152-ФЗ). Метрика с Вебвизором загружается только после «Принять».
 * На сервере баннер не рендерится: HTML страницы одинаковый для всех, LCP не страдает.
 */
export function CookieConsent({ counterId }: { counterId?: string }) {
  const stored = useSyncExternalStore(subscribe, readChoice, () => "necessary" as Choice);
  const [choice, setChoice] = useState<Choice | null>(null);
  /** Выбор сделан, баннер доигрывает анимацию ухода. */
  const [leaving, setLeaving] = useState<Choice | null>(null);
  const current = choice ?? stored;

  useEffect(() => {
    if (current === "all" && counterId) loadMetrika(counterId);
  }, [current, counterId]);

  // выбор уже сохранён в localStorage, но баннер ещё доигрывает уход — не прячем его раньше времени
  if (current && !leaving) return null;

  const decide = (value: Choice) => {
    localStorage.setItem(KEY, value);
    // Без анимаций — сразу; иначе сначала баннер уезжает вниз (см. onAnimationEnd).
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setChoice(value);
    else setLeaving(value);
  };

  return (
    <div
      role="dialog"
      aria-label="Использование cookie"
      className={`cookie-banner${leaving ? " is-leaving" : ""}`}
      onAnimationEnd={(e) => { if (leaving && e.animationName === "cookie-out") { setChoice(leaving); setLeaving(null); } }}
    >
      <CookieDrawing />
      <div className="cookie-text">
        <p className="cookie-title">Ба угощает печеньками</p>
        <p>
          Мы используем cookie и Яндекс Метрику, чтобы сайт работал лучше.{" "}
          <Link href="/politika" className="underline underline-offset-4">Подробнее</Link>
        </p>
      </div>
      <div className="cookie-actions">
        <button type="button" onClick={() => decide("necessary")} className="hand-link cookie-secondary">
          Только нужные
          <HandUnderline />
        </button>
        <button type="button" onClick={() => decide("all")} className="hand-button cookie-primary">
          Принять
        </button>
      </div>
    </div>
  );
}

/** Печенье от руки — в стиле иллюстраций Ба: контур с лёгкой неровностью и шоколадные крошки. */
function CookieDrawing() {
  return (
    <svg className="cookie-drawing" viewBox="0 0 64 64" aria-hidden>
      <path d="M33 6c4 1 3 6 7 7s7-2 9 2-1 7 2 9 7 1 7 6c0 14-11 27-27 27C16 57 6 46 6 32 6 17 17 5 33 6Z" />
      <path className="crumb" d="M22 22c2-1 4 0 4 2s-3 3-4 1" />
      <path className="crumb" d="M37 30c1-2 4-2 4 0s-2 3-4 2" />
      <path className="crumb" d="M20 38c2-1 4 1 3 3s-4 1-3-1" />
      <path className="crumb" d="M33 44c1-1 3-1 3 1s-3 2-3 0" />
      <path className="crumb" d="M45 41c1-1 3 0 2 2" />
    </svg>
  );
}

function loadMetrika(id: string) {
  if (document.getElementById("ym-script")) return;
  const w = window as unknown as { ym?: ((...args: unknown[]) => void) & { a?: unknown[]; l?: number } };
  w.ym =
    w.ym ??
    Object.assign((...args: unknown[]) => {
      (w.ym!.a = w.ym!.a ?? []).push(args);
    }, { l: Date.now() });
  const script = document.createElement("script");
  script.id = "ym-script";
  script.async = true;
  script.src = "https://mc.yandex.ru/metrika/tag.js";
  document.head.appendChild(script);
  w.ym(Number(id), "init", {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: true,
  });
}
