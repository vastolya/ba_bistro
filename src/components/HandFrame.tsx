"use client";

import { useEffect, useRef } from "react";

/** Отступ линии от края и радиус углов, px: лист внутри (.hand-dialog-card) скруглён так же. */
const INSET = 2.7;
const RADIUS = 36;

/** Скруглённый прямоугольник w×h одной линией «от руки»: лёгкая дрожь поперёк хода, без стыка в начале. */
function framePath(w: number, h: number) {
  const r = Math.min(RADIUS, w / 2 - INSET, h / 2 - INSET);
  const sx = w - 2 * (INSET + r);
  const sy = h - 2 * (INSET + r);
  const arc = (Math.PI / 2) * r;
  const total = 2 * (sx + sy) + 4 * arc;
  // целое число волн на круг — конец линии сходится с началом
  const wave = (length: number, phase: number, s: number) =>
    Math.sin((s / total) * Math.round(total / length) * 2 * Math.PI + phase);
  // стороны по часовой от левого верхнего угла: начало, направление, длина (за каждой — угол)
  const sides = [
    { x: INSET + r, y: INSET, dir: 0, length: sx },
    { x: w - INSET, y: INSET + r, dir: 1, length: sy },
    { x: w - INSET - r, y: h - INSET, dir: 2, length: sx },
    { x: INSET, y: h - INSET - r, dir: 3, length: sy },
  ];
  const points: string[] = [];
  let start = 0;
  const add = (x: number, y: number, normal: number, s: number) => {
    const n = 0.24 * wave(9, 0, s) + 0.18 * wave(14.5, 1.3, s) + 0.14 * wave(37, 4, s);
    points.push(`${(x + Math.cos(normal) * n).toFixed(2)} ${(y + Math.sin(normal) * n).toFixed(2)}`);
  };
  for (const side of sides) {
    const along = (side.dir * Math.PI) / 2;
    const normal = along - Math.PI / 2;
    const steps = Math.max(1, Math.round(side.length / 1.5));
    for (let i = 0; i < steps; i++) {
      const s = (i / steps) * side.length;
      add(side.x + Math.cos(along) * s, side.y + Math.sin(along) * s, normal, start + s);
    }
    const endX = side.x + Math.cos(along) * side.length;
    const endY = side.y + Math.sin(along) * side.length;
    const cx = endX - Math.cos(normal) * r;
    const cy = endY - Math.sin(normal) * r;
    const turns = Math.round(arc / 1.5);
    for (let i = 0; i < turns; i++) {
      const a = normal + (i / turns) * (Math.PI / 2);
      add(cx + Math.cos(a) * r, cy + Math.sin(a) * r, a, start + side.length + (i / turns) * arc);
    }
    start += side.length + arc;
  }
  return `M${points.join("L")}Z`;
}

/**
 * Контур листа от руки. Рисуется одной линией под размер родителя, а не нарезкой border-image:
 * при дробном масштабе экрана Chrome терял её куски и проводил волосяную линию по шву, прямо через текст.
 */
export function HandFrame() {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const parent = svg.current?.parentElement;
    if (!parent) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect; // размер вёрстки — анимация появления (scale) не мешает
      if (width && height) path.current?.setAttribute("d", framePath(width, height));
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  return (
    <svg ref={svg} className="hand-frame" aria-hidden>
      <path ref={path} />
    </svg>
  );
}
