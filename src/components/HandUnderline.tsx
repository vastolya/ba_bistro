"use client";

import { useEffect, useLayoutEffect, useRef, useState, type AnimationEvent } from "react";
import { UNDERLINES } from "./underlines";

const randomOther = (current: number) => {
  const next = Math.floor(Math.random() * (UNDERLINES.length - 1));
  return next >= current ? next + 1 : next;
};

/** idle — линия просто видна; erasing — стирается старая; drawing — рисуется новая. */
type Phase = "idle" | "erasing" | "drawing";

/**
 * Линия от руки под рукописной ссылкой (кладётся внутрь элемента с классом hand-link).
 * Видна всегда; при наведении (или фокусе) старая линия стирается, затем пером рисуется
 * другая случайная. Триггер — ближайший предок с data-hand-trigger (например, вся карточка),
 * иначе сам родитель.
 */
export function HandUnderline() {
  const ref = useRef<SVGSVGElement>(null);
  const [line, setLine] = useState<{ index: number; phase: Phase }>({ index: 0, phase: "idle" });

  // Случайная линия с самого начала. Math.random нельзя звать при рендере (сервер и клиент
  // разойдутся при гидратации), а layout-эффект подменяет линию до отрисовки — без мигания.
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- значение доступно только на клиенте
    setLine({ index: Math.floor(Math.random() * UNDERLINES.length), phase: "idle" });
  }, []);

  useEffect(() => {
    const parent = ref.current?.parentElement;
    const trigger = parent?.closest<HTMLElement>("[data-hand-trigger]") ?? parent;
    if (!trigger) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const redraw = () =>
      setLine((l) => {
        // Без анимаций просто меняем линию: событий animationend не будет.
        if (reducedMotion.matches) return { index: randomOther(l.index), phase: "idle" };
        // Пока идёт стирание или рисование — не перебиваем, цикл доиграет до конца.
        return l.phase === "idle" ? { ...l, phase: "erasing" } : l;
      });
    const onEnter = (e: PointerEvent) => { if (e.pointerType === "mouse") redraw(); };
    const onFocus = (e: FocusEvent) => { if ((e.target as Element).matches(":focus-visible")) redraw(); };
    trigger.addEventListener("pointerenter", onEnter);
    trigger.addEventListener("focusin", onFocus);
    return () => {
      trigger.removeEventListener("pointerenter", onEnter);
      trigger.removeEventListener("focusin", onFocus);
    };
  }, []);

  const onAnimationEnd = (e: AnimationEvent<SVGPathElement>) => {
    if (e.animationName === "hand-link-erase") {
      setLine((l) => ({ index: randomOther(l.index), phase: "drawing" }));
    } else if (e.animationName === "hand-link-draw") {
      setLine((l) => ({ ...l, phase: "idle" }));
    }
  };

  return (
    <svg ref={ref} aria-hidden viewBox="0 0 100 12" preserveAspectRatio="none">
      <path
        pathLength={1}
        d={UNDERLINES[line.index]}
        className={line.phase === "idle" ? undefined : `is-${line.phase}`}
        onAnimationEnd={onAnimationEnd}
      />
    </svg>
  );
}
