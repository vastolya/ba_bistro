"use client";

import { useRef, useState, type AnimationEvent, type ReactNode } from "react";

/**
 * Повар с котлетой в ячейке «Все события» (отдельно от ссылки):
 * при наведении бежит на месте, по клику один раз убегает за правый край страницы,
 * проявляется у левого края ячейки и прибегает на своё место. Пока бежит — повторный клик ничего не делает.
 * CSS — в home.css (.running-chef-trigger).
 */
export function ChefRunner({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [running, setRunning] = useState(false);

  const run = () => {
    const button = ref.current;
    const chef = button?.querySelector(".running-chef");
    if (!button || !chef || running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Туда — до правого края окна с запасом, чтобы скрылся целиком; обратно — от левого края ячейки.
    const { left } = chef.getBoundingClientRect();
    const cellLeft = (button.closest("li") ?? button).getBoundingClientRect().left;
    button.style.setProperty("--chef-run", `${Math.ceil(document.documentElement.clientWidth - left + 24)}px`);
    button.style.setProperty("--chef-back", `${-Math.floor(left - cellLeft)}px`);
    setRunning(true);
  };

  const onAnimationEnd = (e: AnimationEvent) => {
    if (e.animationName === "chef-escape") setRunning(false);
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Повар с котлетой: нажмите — и он убежит"
      className={`running-chef-trigger${running ? " is-running" : ""}`}
      onClick={run}
      onAnimationEnd={onAnimationEnd}
    >
      {children}
    </button>
  );
}
