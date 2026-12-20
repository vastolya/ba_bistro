"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Лента событий на главной. На телефоне (≤700 px, см. .events-list в home.css) — горизонтальный свайп:
 * карточки по 80 % ширины, следующая выглядывает из-за края. Без кнопок и индикаторов: когда лента впервые
 * попадает в кадр, карточки «подмигивают» — сдвигаются влево и пружинят назад, чтобы было видно, что их листают.
 * На широком экране это обычная сетка без прокрутки — подсказки нет.
 */
export function EventsSlider({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    // Подсказка — один раз, если лента листается, её ещё не трогали и анимации не отключены.
    let touched = false;
    const onTouch = () => { touched = true; setNudge(false); };
    list.addEventListener("pointerdown", onTouch, { once: true });
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        const canScroll = list.scrollWidth - list.clientWidth > 4;
        if (canScroll && !touched && !matchMedia("(prefers-reduced-motion: reduce)").matches) setNudge(true);
      },
      { threshold: 0.6 },
    );
    seen.observe(list);

    return () => {
      list.removeEventListener("pointerdown", onTouch);
      seen.disconnect();
    };
  }, []);

  return (
    <ol
      ref={listRef}
      className={`events-list${nudge ? " is-nudging" : ""}`}
      onAnimationEnd={(e) => { if (e.animationName === "events-nudge") setNudge(false); }}
    >
      {children}
    </ol>
  );
}
