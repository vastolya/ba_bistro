"use client";
/* eslint-disable @next/next/no-img-element -- векторный рисунок, оптимизатор не нужен */

import { useEffect, useRef } from "react";
import { CAT_VIEWBOX, catEyes } from "./cat-eyes";

/** Скорость, с которой зрачки догоняют курсор (доля пути за кадр). */
const FOLLOW = 0.16;
/** На каком расстоянии (в ширинах рисунка) от глаза взгляд упирается в край. */
const FULL_REACH_AT = 0.35;

/**
 * Кот из секции «Что будешь?». Тело — обычная картинка, зрачки — inline-SVG поверх неё,
 * в той же системе координат. Зрачки смотрят на курсор (или палец), пока секция на экране.
 */
export function CatAtTable() {
  const svgRef = useRef<SVGSVGElement>(null);
  const pupilRefs = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    const current = catEyes.map(() => ({ x: 0, y: 0 }));
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    const targetFor = (index: number) => {
      if (!pointer || reduced.matches) return { x: 0, y: 0 };
      const eye = catEyes[index];
      const rect = svg.getBoundingClientRect();
      const scale = rect.width / CAT_VIEWBOX.width;
      const dx = pointer.x - (rect.left + eye.center.x * scale);
      const dy = pointer.y - (rect.top + eye.center.y * scale);
      const distance = Math.hypot(dx, dy);
      if (distance < 1) return { x: 0, y: 0 };
      const strength = Math.min(1, distance / (rect.width * FULL_REACH_AT));
      const reachY = dy < 0 ? eye.reach.up : eye.reach.down;
      return { x: (dx / distance) * strength * eye.reach.x, y: (dy / distance) * strength * reachY };
    };

    const tick = () => {
      frame = 0;
      let moving = false;
      catEyes.forEach((_, i) => {
        const target = targetFor(i);
        const pos = current[i];
        pos.x += (target.x - pos.x) * FOLLOW;
        pos.y += (target.y - pos.y) * FOLLOW;
        if (Math.abs(target.x - pos.x) > 0.05 || Math.abs(target.y - pos.y) > 0.05) moving = true;
        pupilRefs.current[i]?.setAttribute("transform", `translate(${pos.x.toFixed(2)} ${pos.y.toFixed(2)})`);
      });
      if (moving) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      wake();
    };
    // Курсор ушёл из окна — кот снова смотрит прямо.
    const onLeave = (event: MouseEvent) => {
      if (event.relatedTarget) return;
      pointer = null;
      wake();
    };

    let listening = false;
    const listen = (on: boolean) => {
      if (on === listening) return;
      listening = on;
      const method = on ? "addEventListener" : "removeEventListener";
      window[method]("pointermove", onMove as EventListener, { passive: true } as AddEventListenerOptions);
      document[method]("mouseout", onLeave as EventListener);
    };

    // Следим за курсором только пока кот на экране.
    const observer = new IntersectionObserver(([entry]) => listen(entry.isIntersecting), { rootMargin: "100px" });
    observer.observe(svg);

    return () => {
      observer.disconnect();
      listen(false);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="cat">
      <img
        src="/images/cat-at-table.svg"
        alt="Кот с вилкой и ножом заглядывает в тарелку"
        width={2125}
        height={1261}
        loading="lazy"
        decoding="async"
      />
      <svg
        ref={svgRef}
        className="cat-pupils"
        viewBox={`0 0 ${CAT_VIEWBOX.width} ${CAT_VIEWBOX.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {catEyes.map((eye) => (
            <clipPath key={eye.id} id={`cat-eye-${eye.id}`}>
              <path d={eye.mask} />
            </clipPath>
          ))}
        </defs>
        {catEyes.map((eye, i) => (
          <g key={eye.id} clipPath={`url(#cat-eye-${eye.id})`}>
            <path ref={(el) => { pupilRefs.current[i] = el; }} d={eye.d} fill="#1F1F1F" />
          </g>
        ))}
      </svg>
    </div>
  );
}
