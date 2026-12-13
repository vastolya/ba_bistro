"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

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
  const current = choice ?? stored;

  useEffect(() => {
    if (current === "all" && counterId) loadMetrika(counterId);
  }, [current, counterId]);

  if (current) return null;

  const decide = (value: Choice) => {
    localStorage.setItem(KEY, value);
    setChoice(value);
  };

  return (
    <div
      role="dialog"
      aria-label="Использование cookie"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-2xl flex-col gap-3 rounded-2xl bg-ink p-4 text-small text-paper shadow-xl sm:flex-row sm:items-center"
    >
      <p className="flex-1">
        Мы используем cookie и Яндекс Метрику, чтобы сайт работал лучше.{" "}
        <Link href="/politika" className="underline underline-offset-4">Подробнее</Link>
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => decide("necessary")} className="rounded-full border border-paper/40 px-4 py-2 hover:border-paper">
          Только нужные
        </button>
        <button type="button" onClick={() => decide("all")} className="rounded-full bg-paper px-4 py-2 font-medium text-ink hover:bg-cream">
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
