"use client";
/* eslint-disable @next/next/no-img-element -- фото уже нарезаны под srcset, как в прототипе */

import { menuPdf } from "@/content/site";
import { VisitLink } from "@/components/VisitLink";
import { HandUnderline } from "../HandUnderline";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { CatAtTable } from "./CatAtTable";

const dishes = [
  {
    id: "cutlets",
    title: "Ба, мне три!",
    lines: ["Три котлетки Вагю", "на гриле"],
    className: "dish-cutlets",
    img: {
      src: "/images/cutlet-bowl-960.webp",
      srcSet: "/images/cutlet-bowl-384.webp 384w, /images/cutlet-bowl-640.webp 640w, /images/cutlet-bowl-960.webp 960w, /images/cutlet-bowl-1280.webp 1280w",
      width: 960,
      height: 960,
      alt: "Котлетка Вагю на гриле с рисом в тёмной миске",
    },
  },
  {
    id: "salmon",
    title: "Лосось терияки",
    lines: ["Филе лосося", "с соусом терияки"],
    className: "dish-salmon",
    img: {
      src: "/images/salmon-bowl-960.webp",
      srcSet: "/images/salmon-bowl-384.webp 384w, /images/salmon-bowl-640.webp 640w, /images/salmon-bowl-960.webp 960w, /images/salmon-bowl-1280.webp 1280w",
      width: 960,
      height: 960,
      alt: "Филе лосося терияки с рисом в тёмной миске",
    },
  },
];

/** На сколько пикселей увести палец вбок, чтобы сменилось блюдо. */
const SWIPE = 24;
const easing = "cubic-bezier(.23, 1, .32, 1)";
const plate = (x: number, y: number, angle: number) => `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`;

/** Карусель «Что будешь?» — анимация тарелок из прототипа (Web Animations API). */
export function MenuCarousel() {
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");
  const stageRef = useRef<HTMLDivElement>(null);
  const dishRefs = useRef<(HTMLDivElement | null)[]>([]);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const animations = useRef(new Map<HTMLElement, Animation>());
  const activeRef = useRef(0);
  const gesture = useRef<{ id: number; x: number; y: number } | undefined>(undefined);

  const stopMotion = () => {
    for (const animation of animations.current.values()) animation.cancel();
    animations.current.clear();
    dishRefs.current.forEach((d) => d?.classList.remove("is-moving"));
    captionRefs.current.forEach((c) => c?.classList.remove("is-moving"));
  };

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => e.matches && stopMotion();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  // Свайп двумя пальцами по тачпаду (горизонтальная прокрутка): один жест — одно блюдо.
  // Слушатель не пассивный, чтобы горизонтальный жест не листал историю браузера.
  const moveRef = useRef<(step: number) => void>(() => {});
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let sum = 0;
    let locked = false;
    let idle: number | undefined;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      // Жест закончился, когда события перестали приходить (инерция тоже часть жеста).
      clearTimeout(idle);
      idle = window.setTimeout(() => { sum = 0; locked = false; }, 220);
      if (locked) return;
      sum += event.deltaX;
      if (Math.abs(sum) < 40) return;
      locked = true;
      moveRef.current(sum > 0 ? 1 : -1);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      stage.removeEventListener("wheel", onWheel);
      clearTimeout(idle);
    };
  }, []);

  function move(step: number) {
    const stage = stageRef.current;
    const outIndex = activeRef.current;
    const inIndex = (outIndex + step + dishes.length) % dishes.length;
    const outgoing = dishRefs.current[outIndex];
    const incoming = dishRefs.current[inIndex];
    if (!stage || !outgoing || !incoming) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animate = !reduced && typeof incoming.animate === "function";
    const outgoingTransform = animate && animations.current.has(outgoing) ? getComputedStyle(outgoing).transform : "none";
    const incomingTransform = animate && animations.current.has(incoming) ? getComputedStyle(incoming).transform : undefined;
    const captionOut = captionRefs.current[outIndex];
    const captionIn = captionRefs.current[inIndex];
    // Подпись, прерванная на полпути, продолжает с того места, где была.
    const captionFrom = (el: HTMLElement | null | undefined) =>
      el && animate && animations.current.has(el) ? { transform: getComputedStyle(el).transform, opacity: getComputedStyle(el).opacity } : undefined;
    const captionOutFrom = captionFrom(captionOut);
    const captionInFrom = captionFrom(captionIn);

    stopMotion();
    activeRef.current = inIndex;
    setActive(inIndex);
    setStatus(`${inIndex + 1} из ${dishes.length}. ${dishes[inIndex].title}`);
    if (!animate) return;

    // Оба конца движения — за пределами сцены, даже когда тарелка наклонена.
    // Сцена может быть уже экрана: тарелка уезжает ещё и на ширину поля сбоку.
    const travel = step * (stage.clientWidth * 1.08 + Math.max(0, stage.getBoundingClientRect().left));
    const dip = Math.min(36, stage.clientWidth * 0.055);
    stage.classList.remove("is-switching");
    requestAnimationFrame(() => stage.classList.add("is-switching"));
    outgoing.classList.add("is-moving");

    const leave = outgoing.animate(
      [{ transform: outgoingTransform }, { transform: plate(-travel, dip, -step * 9) }],
      { duration: 595, easing: "cubic-bezier(.36, .05, .56, .97)", fill: "forwards" },
    );
    animations.current.set(outgoing, leave);
    leave.onfinish = () => {
      if (animations.current.get(outgoing) !== leave) return;
      outgoing.classList.remove("is-moving");
      animations.current.delete(outgoing);
      leave.cancel();
    };

    const enter = incoming.animate(
      [
        { transform: incomingTransform ?? plate(travel, dip, step * 9), easing },
        { transform: plate(-travel * 0.018, 0, -step * 0.8), offset: 0.82, easing: "ease-out" },
        { transform: plate(0, 0, 0) },
      ],
      { duration: 795, delay: incomingTransform ? 0 : 80, fill: "backwards" },
    );
    animations.current.set(incoming, enter);
    enter.onfinish = () => {
      if (animations.current.get(incoming) === enter) animations.current.delete(incoming);
    };

    // Заголовок и описание уезжают вслед за тарелкой: в ту же сторону, но короче и с растворением.
    const shift = step * Math.min(220, stage.clientWidth * 0.22);
    if (captionOut) {
      captionOut.classList.add("is-moving");
      const out = captionOut.animate(
        [captionOutFrom ?? { transform: "none", opacity: 1 }, { transform: `translateX(${-shift}px)`, opacity: 0 }],
        { duration: 480, easing: "cubic-bezier(.36, .05, .56, .97)", fill: "forwards" },
      );
      animations.current.set(captionOut, out);
      out.onfinish = () => {
        if (animations.current.get(captionOut) !== out) return;
        captionOut.classList.remove("is-moving");
        animations.current.delete(captionOut);
        out.cancel();
      };
    }
    if (captionIn) {
      const into = captionIn.animate(
        [captionInFrom ?? { transform: `translateX(${shift}px)`, opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 640, delay: captionInFrom ? 0 : 220, easing, fill: "backwards" },
      );
      animations.current.set(captionIn, into);
      into.onfinish = () => {
        if (animations.current.get(captionIn) === into) animations.current.delete(captionIn);
      };
    }
  }

  useEffect(() => { moveRef.current = move; });

  /**
   * Свайп по сцене и по подписи под ней. Блюдо меняется сразу, как палец ушёл вбок на SWIPE, а не когда его отпустили:
   * иначе наклонный жест терялся — к концу движения он уже «не горизонтальный» или его забрала прокрутка страницы.
   * Один жест — одно блюдо.
   */
  const onSwipeMove = (event: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (g?.id !== event.pointerId) return;
    const x = event.clientX - g.x;
    if (Math.abs(x) < SWIPE || Math.abs(x) <= Math.abs(event.clientY - g.y)) return;
    gesture.current = undefined;
    move(x < 0 ? 1 : -1);
  };
  const onSwipeCancel = (event: PointerEvent<HTMLDivElement>) => {
    if (gesture.current?.id === event.pointerId) gesture.current = undefined;
  };
  const swipe = {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      // Тянуть можно и пальцем, и мышью (левой кнопкой); на подписи мышью выделяют текст — там только пальцем.
      if (!event.isPrimary || event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
      if (event.pointerType === "mouse" && event.currentTarget !== stageRef.current) return;
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: onSwipeMove,
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      onSwipeMove(event); // быстрый взмах: последняя точка могла прийти только с отпусканием
      onSwipeCancel(event);
    },
    onPointerCancel: onSwipeCancel,
  };

  return (
    <section className="menu screen" aria-labelledby="menu-title" aria-roledescription="карусель">
      <h2 id="menu-title" className="home-heading">Что будешь?</h2>
      <div
        className="menu-stage"
        ref={stageRef}
        {...swipe}
        onAnimationEnd={(event) => {
          if (event.animationName === "cat-nudge") event.currentTarget.classList.remove("is-switching");
        }}
      >
        <CatAtTable />
        <div className="dish-window" id="dishes">
          {dishes.map((dish, i) => (
            <div
              key={dish.id}
              ref={(el) => { dishRefs.current[i] = el; }}
              className={`dish ${dish.className}`}
              role="group"
              aria-roledescription="слайд"
              aria-label={`${i + 1} из ${dishes.length}. ${dish.title}`}
              aria-hidden={i !== active || undefined}
            >
              <img
                src={dish.img.src}
                srcSet={dish.img.srcSet}
                sizes="79vw"
                width={dish.img.width}
                height={dish.img.height}
                alt={dish.img.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </div>
          ))}
        </div>
        <div
          className="carousel-controls"
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }}
        >
          <button className="carousel-button prev" type="button" aria-controls="dishes" aria-label="Предыдущее блюдо" onClick={() => move(-1)}>
            <img src="/images/arrow-prev.svg" alt="" width={483} height={483} />
          </button>
          <button className="carousel-button next" type="button" aria-controls="dishes" aria-label="Следующее блюдо" onClick={() => move(1)}>
            <img src="/images/arrow-next.svg" alt="" width={483} height={483} />
          </button>
        </div>
      </div>
      <div className="menu-copy" {...swipe}>
        {dishes.map((dish, i) => (
          <div key={dish.id} className="dish-caption" data-caption={dish.id} aria-hidden={i !== active || undefined} ref={(el) => { captionRefs.current[i] = el; }}>
            {/* Обводка — вокруг самого названия: подстраивается под его длину и уезжает вместе с ним. */}
            <h3>
              <span className="dish-title">
                {dish.title}
                <img className="dish-circle" src="/images/dish-circle.svg" alt="" width={2461} height={582} loading="lazy" />
              </span>
            </h3>
            <p>
              {dish.lines[0]}
              <br />
              {dish.lines[1]}
            </p>
          </div>
        ))}
      </div>
      <p className="menu-end text-center">
        <a href={menuPdf} target="_blank" rel="noopener" className="hand-link">
          Всё меню
          <HandUnderline />
        </a>
        <VisitLink />
      </p>
      <p className="visually-hidden" role="status" aria-atomic="true">{status}</p>
    </section>
  );
}
