/* eslint-disable @next/next/no-img-element -- SVG-рисунок: next/image его не оптимизирует, а обрезка и сдвиг делаются CSS */
"use client";

import { useEffect, useRef } from "react";

/**
 * «Дети тянут котлетку» (children.svg). Наведи — котлетка натягивается.
 * Схвати ребёнка (не котлету) и потяни — поможешь ему; отпусти — всё отпружинит на место.
 *
 * В рисунке контуры детей и котлеты слиты в общие пути, поэтому рисунок не делится на части.
 * Вместо этого одна и та же картинка выводится трижды и обрезается на три полосы
 * (левый ребёнок · котлета с ладошками · правый ребёнок, см. .tug в home.css).
 * Скрипт двигает только две CSS-переменные: --pull (во сколько раз растянута котлета)
 * и --shift (на сколько всё уехало в сторону, % ширины рисунка).
 */

const SRC = "/images/children.svg";

/** Покой, наведение и самое сильное натяжение котлеты. */
const PULL_REST = 1;
const PULL_HOVER = 1.1;
const PULL_MAX = 1.24;
/** Дальше этого (в % ширины рисунка) котлету не утащить, сколько ни тяни. */
const SHIFT_MAX = 18;
/** Чем меньше, тем раньше нарастает сопротивление (доля ширины рисунка). */
const RESISTANCE = 0.5;

type Spring = { stiffness: number; damping: number };
/** Пока тянут: рисунок плотно идёт за курсором, без раскачки. */
const FOLLOW: Spring = { stiffness: 1400, damping: 75 };
/** Отпустили: быстрый возврат с одним небольшим перелётом через центр, без желейной раскачки. */
const RELEASE: Spring = { stiffness: 260, damping: 22 };
/** «Уменьшить движение» в системе: без покачиваний (критическое затухание). */
const calm = ({ stiffness }: Spring): Spring => ({ stiffness, damping: 2 * Math.sqrt(stiffness) });

export function TugOfPatty() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Текущее значение, скорость и цель для каждой переменной.
    const shift = { value: 0, velocity: 0, target: 0 };
    const pull = { value: PULL_REST, velocity: 0, target: PULL_REST };
    let spring = RELEASE;
    let hovering = false;
    let dragStartX: number | null = null;
    let frame = 0;
    let lastTime = 0;

    const render = () => {
      el.style.setProperty("--shift", `${shift.value}%`);
      el.style.setProperty("--pull", String(pull.value));
    };

    /** Один шаг пружины; true — если уже успокоилась. */
    const advance = (axis: typeof shift, dt: number) => {
      const { stiffness, damping } = reduceMotion ? calm(spring) : spring;
      const force = stiffness * (axis.target - axis.value) - damping * axis.velocity;
      axis.velocity += force * dt;
      axis.value += axis.velocity * dt;
      const settled = Math.abs(axis.target - axis.value) < 0.001 && Math.abs(axis.velocity) < 0.01;
      if (settled) Object.assign(axis, { value: axis.target, velocity: 0 });
      return settled;
    };

    const tick = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 1 / 30); // после свёрнутой вкладки не «выстреливать»
      lastTime = time;
      const settled = [advance(shift, dt), advance(pull, dt)].every(Boolean);
      render();
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const animate = () => {
      if (frame) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const restingPull = () => (hovering ? PULL_HOVER : PULL_REST);

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovering = true;
      if (dragStartX === null) pull.target = PULL_HOVER;
      animate();
    };
    const onLeave = () => {
      hovering = false;
      if (dragStartX === null) pull.target = PULL_REST;
      animate();
    };
    const onDown = (e: PointerEvent) => {
      // Тянуть можно только за детей. clip-path обрезает и область нажатия,
      // поэтому e.target — та полоса рисунка, по которой нажали.
      const grabbed = e.target as Element;
      if (!grabbed.matches(".tug-left, .tug-right")) return;
      el.setPointerCapture(e.pointerId);
      dragStartX = e.clientX;
      spring = FOLLOW;
      el.dataset.dragging = "";
    };
    const onMove = (e: PointerEvent) => {
      if (dragStartX === null) return;
      // tanh: сначала легко, потом всё туже, и не дальше SHIFT_MAX.
      const stretch = Math.tanh((e.clientX - dragStartX) / (el.offsetWidth * RESISTANCE));
      shift.target = stretch * SHIFT_MAX;
      pull.target = PULL_HOVER + (PULL_MAX - PULL_HOVER) * Math.abs(stretch);
      animate();
    };
    const onUp = () => {
      if (dragStartX === null) return;
      dragStartX = null;
      spring = RELEASE;
      delete el.dataset.dragging;
      shift.target = 0;
      pull.target = restingPull();
      animate();
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div ref={ref} className="dinner-drawing tug" aria-hidden="true">
      <img className="tug-left" src={SRC} alt="" width={484} height={313} decoding="async" draggable={false} />
      <img className="tug-patty" src={SRC} alt="" width={484} height={313} decoding="async" draggable={false} />
      <img className="tug-right" src={SRC} alt="" width={484} height={313} decoding="async" draggable={false} />
    </div>
  );
}
