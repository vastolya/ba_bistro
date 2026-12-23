"use client";

import { useEffect, useRef } from "react";
import { CAT_SNACK_VIEWBOX, catSnack } from "./catSnackParts";

/** Насколько зрачки смещаются к курсору, в единицах рисунка (глаз узкий: по вертикали почти некуда). */
const REACH = { x: 3, y: 1 };
/** Скорость, с которой зрачки догоняют курсор (доля пути за кадр). */
const FOLLOW = 0.16;

/**
 * Стол за краями рисунка: продолжает его линию (концы — 6.6, 63.2 и 230, 61.6) до краёв любого экрана.
 * Лишнее обрезает .nf (overflow: clip).
 */
const TABLE_LEFT =
  "M7.5 63.2C-20 63.6-48 62.4-80 63.1S-140 64.6-175 63.6-245 62.2-290 63S-380 64.4-440 63.4-560 62.6-640 63.2-820 63.8-1000 63-1300 63.5-1600 63.2";
/**
 * Пар — три волнистые струйки над котлетой, линиями (в исходнике — залитые контуры, их не «прорисуешь»).
 * Стоят там же, где в рисунке, но длиннее: от котлеты почти до стола.
 */
const STEAM = [
  "M74 109C70.5 104 70.5 100 73.5 96S77 88 73.5 83.5 71.5 79 73 75.5",
  "M88.5 108C85.5 103.5 86 99.5 89 95.5S92 87 88.5 82.5 86.5 78 88 74.5",
  "M106 109C103 104.5 103.5 100 106.5 96S109.5 88 106 83.5 104 79 105.5 75.5",
];
const TABLE_RIGHT =
  "M229 61.6C255 61.2 282 62.4 315 61.9S372 60.6 410 61.4 480 62.6 530 61.8 610 60.9 680 61.6 820 62.4 960 61.7 1240 61.2 1500 61.8 1840 61.5";

/**
 * 404: кот из айдентики («Кот и котлета») смотрит из-за стола, над котлетой пар.
 * Пар (струйки тянутся вверх и тают) и появление сцены — CSS-анимации в not-found.css; зрачки смотрят на курсор (или палец), как у кота на главной.
 */
export function CatSnack() {
  const svgRef = useRef<SVGSVGElement>(null);
  const pupilRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const pupils = pupilRef.current;
    if (!svg || !pupils) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let pointer: { x: number; y: number } | null = null;
    const pos = { x: 0, y: 0 };
    let frame = 0;

    const target = () => {
      if (!pointer || reduced.matches) return { x: 0, y: 0 };
      const rect = svg.getBoundingClientRect();
      // Центр между глазами — 92, 50 в единицах рисунка.
      const dx = pointer.x - (rect.left + (92 / 237) * rect.width);
      const dy = pointer.y - (rect.top + (50 / 172) * rect.height);
      const distance = Math.hypot(dx, dy);
      if (distance < 1) return { x: 0, y: 0 };
      const strength = Math.min(1, distance / (rect.width * 0.35));
      return { x: (dx / distance) * strength * REACH.x, y: (dy / distance) * strength * REACH.y };
    };
    const tick = () => {
      frame = 0;
      const t = target();
      pos.x += (t.x - pos.x) * FOLLOW;
      pos.y += (t.y - pos.y) * FOLLOW;
      pupils.setAttribute("transform", `translate(${pos.x.toFixed(2)} ${pos.y.toFixed(2)})`);
      if (Math.abs(t.x - pos.x) > 0.02 || Math.abs(t.y - pos.y) > 0.02) frame = requestAnimationFrame(tick);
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
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg ref={svgRef} className="snack" viewBox={CAT_SNACK_VIEWBOX} aria-hidden="true" focusable="false">
      <g className="snack-lines">
        <path d={TABLE_LEFT} />
        <path d={TABLE_RIGHT} />
      </g>
      <g className="snack-ink">
        {[...catSnack.table, ...catSnack.plate, ...catSnack.cutlet, ...catSnack.paw, ...catSnack.pawMarks].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      <g className="snack-steam">
        {STEAM.map((d) => <path key={d} d={d} pathLength={1} />)}
      </g>

      <g className="snack-ink">
        {[...catSnack.head, ...catSnack.whiskersLeft, ...catSnack.whiskersRight].map((d) => <path key={d} d={d} />)}
        <g ref={pupilRef}>{catSnack.pupils.map((d) => <path key={d} d={d} />)}</g>
      </g>
    </svg>
  );
}
