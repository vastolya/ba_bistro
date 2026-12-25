"use client";

/* eslint-disable @next/next/no-img-element -- вырезанные фото мерча уже в webp */
import { useEffect, useRef, useState } from "react";
import { startMerchPhysics } from "./merch-physics";
/**
 * Мерч на бельевой верёвке: вещи висят на прищепках, под каждой — бумажная бирка на нитке
 * с рукописным названием и цветами. Без JS (и до его загрузки) — статичная картинка: верёвка-парабола,
 * вещи на ней. После загрузки всё оживает в физической симуляции (merch-physics.ts): вещь можно
 * тянуть и толкать, верёвка тянется за ней, и соседние вещи раскачиваются. Стили — home.css, «Мерч».
 * На телефоне (до 700 px) та же верёвка длиннее экрана: её листают вбок, вещи крупные, по одной в центре.
 */

/* Провисание: верёвка — парабола y = ROPE_TOP + SAG·t·(1−t) в координатах viewBox 0 0 100 ROPE_H.
   Вещь с центром в доле t ширины висит на высоте ropeY(t): то же считает CSS из --t (home.css, «Мерч») —
   константы 10 / 160 / 80 там те же. */
const ROPE_H = 80;
const ROPE_TOP = 10;
const SAG = 160;
const ropeY = (t: number) => ROPE_TOP + SAG * t * (1 - t);

/* Линия «от руки»: парабола из коротких отрезков с небольшим детерминированным дрожанием. */
const ropePath = (() => {
  const steps = 40;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const wobble = i === 0 || i === steps ? 0 : Math.sin(i * 2.3) * 0.5 + Math.sin(i * 0.9) * 0.35;
    d += `${i ? "L" : "M"}${(t * 100).toFixed(2)} ${(ropeY(t) + wobble).toFixed(2)}`;
  }
  return d;
})();

type Item = {
  key: string;
  name: string;
  photo: { src: string; srcSet: string; sizes: string; width: number; height: number; alt: string };
  /** Вес относительно узла верёвки: тяжёлая вещь сильнее тянет верёвку и качается спокойнее. */
  mass: number;
  /** Цвета вещи: заливка кляксы и название для скринридера. */
  colors: { fill: string; name: string }[];
};

const items: Item[] = [
  {
    key: "hat",
    name: "Шапка от Ба",
    mass: 4,
    photo: {
      src: "/images/hat-400.webp",
      srcSet: "/images/hat-240.webp 240w, /images/hat-400.webp 400w",
      sizes: "(max-width: 700px) 54vw, 16vw",
      width: 400,
      height: 596,
      alt: "Светлая шапка-капор от Ба",
    },
    colors: [
      { fill: "#F4EFE2", name: "молочный" },
      { fill: "#6B7B6A", name: "оливковый" },
    ],
  },
  {
    key: "mittens",
    name: "Варежки от Ба",
    mass: 4,
    photo: {
      src: "/images/mittens-400.webp",
      srcSet: "/images/mittens-240.webp 240w, /images/mittens-400.webp 400w",
      sizes: "(max-width: 700px) 64vw, 23vw",
      width: 400,
      height: 500,
      alt: "Тёмные варежки от Ба на шнурке",
    },
    colors: [
      { fill: "#5B6C72", name: "графитовый" },
      { fill: "#F4EFE2", name: "молочный" },
    ],
  },
  {
    key: "warmer",
    name: "Грелка от Ба",
    mass: 6,
    photo: {
      src: "/images/warmer-400.webp",
      srcSet: "/images/warmer-240.webp 240w, /images/warmer-400.webp 400w",
      sizes: "(max-width: 700px) 56vw, 20vw",
      width: 400,
      height: 600,
      alt: "Грелка в светлом вязаном чехле от Ба",
    },
    colors: [{ fill: "#D0DDC4", name: "мятный" }],
  },
];

/* Деревянная прищепка: две половинки и пружинка. */
function Clothespin() {
  return (
    <svg className="merch-pin" viewBox="0 0 22 46" aria-hidden>
      <path d="M4.5 2.5c1.6-1.2 4-1.1 5.2.2l.6 39.6c0 1.6-1 2.4-2.6 2.4s-2.6-.9-2.7-2.5z" />
      <path d="M12.3 2.6c1.3-1.3 3.7-1.3 5.2-.1l-.4 39.8c-.1 1.6-1.1 2.4-2.7 2.4s-2.6-.8-2.6-2.4z" />
      <path className="spring" d="M6.5 16.5c2.5-1.6 6.5-1.7 9-.1M6.6 19.5c2.6 1.5 6.4 1.5 8.9-.1" />
    </svg>
  );
}

/* Клякса цвета с обводкой от руки. */
function Swatch({ fill, index }: { fill: string; index: number }) {
  const d =
    index % 2
      ? "M15.6 2.6c7.8-.2 13.6 5.4 13.8 13 .2 7.9-5.4 13.7-13.2 13.9C8.4 29.7 2.6 24.3 2.5 16.5 2.4 8.6 8 2.8 15.6 2.6Z"
      : "M16.5 2.5c7.5.3 13 5.8 13 13.2.1 7.6-5.6 13.6-13.3 13.8C8.6 29.7 2.6 24 2.5 16.3 2.4 8.4 8.6 2.2 16.5 2.5Z";
  return (
    <svg className="merch-swatch" viewBox="0 0 32 32" aria-hidden>
      <path d={d} fill={fill} />
    </svg>
  );
}

export function MerchLine() {
  const line = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const phone = matchMedia("(max-width: 700px)"); // та же граница, что в home.css
    let stop: (() => void) | undefined;
    const start = () => {
      stop?.();
      stop = line.current ? startMerchPhysics(line.current, (phone.matches && scroller.current) || undefined) : undefined;
    };
    start();
    phone.addEventListener("change", start);
    return () => {
      phone.removeEventListener("change", start);
      stop?.();
    };
  }, []);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max > 0) setActive(Math.round((el.scrollLeft / max) * (items.length - 1)));
  };

  return (
    <div className="merch">
      <div className="merch-scroller" ref={scroller} onScroll={onScroll}>
        <div className="merch-line" ref={line}>
          <svg className="merch-rope" viewBox={`0 0 100 ${ROPE_H}`} preserveAspectRatio="none" aria-hidden>
            <path d={ropePath} />
          </svg>
          <ul className="merch-products">
            {items.map((item) => (
              <li key={item.key} className={`product product-${item.key}`} data-mass={item.mass}>
                <figure className="product-hang">
                  <Clothespin />
                  <div className="product-item">
                    <img
                      className="product-photo"
                      {...item.photo}
                      alt={item.photo.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <figcaption className="merch-tag">
                    <span className="merch-tag-name">{item.name}</span>
                    <span className="merch-tag-colors">
                      {item.colors.map((c, k) => (
                        <Swatch key={c.fill} fill={c.fill} index={k} />
                      ))}
                      <span className="visually-hidden">
                        {item.colors.length > 1 ? "Цвета: " : "Цвет: "}
                        {item.colors.map((c) => c.name).join(", ")}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="merch-dots" aria-hidden>
        {items.map((item, i) => (
          <span key={item.key} data-active={i === active || undefined} />
        ))}
      </div>
    </div>
  );
}
