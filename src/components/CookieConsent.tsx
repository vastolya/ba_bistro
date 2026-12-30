"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

const KEY = "ba-cookie-consent";
type Choice = "all" | "necessary";

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};
/** Safari с запретом cookie бросает ошибку при любом обращении к localStorage — без try падал React и с ним весь сайт (бургер, формы). */
const readChoice = () => {
  try {
    return localStorage.getItem(KEY) as Choice | null;
  } catch {
    return null;
  }
};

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
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // хранилище запрещено: выбор действует до перезагрузки страницы
    }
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
      <p className="cookie-title">Ба угощает печеньками!</p>
      <p className="cookie-body">
        Мы используем куки и Яндекс Метрику, чтобы сайт работал лучше.{" "}
        <Link href="/politika" className="underline underline-offset-4">Подробнее.</Link>
      </p>
      <div className="cookie-actions">
        <button type="button" onClick={() => decide("necessary")} className="cookie-secondary">
          Только нужные
        </button>
        <button type="button" onClick={() => decide("all")} className="pill-button pill-button-dark cookie-primary">
          Принять
        </button>
      </div>
    </div>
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
