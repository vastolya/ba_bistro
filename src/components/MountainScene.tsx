"use client";

import { useEffect, useRef, useState } from "react";
import { dragAlongPath } from "./dragAlongPath";

/**
 * Сцена страницы «Как найти»: одна гора и одна фраза вдоль пути — «паркуйся на P1 → вверх на «Чуйском тракте» →
 * вниз по синей «Кедровой» → Ба». Путь и подписи видны сразу, а Ба показывает его сама: выходит с парковки,
 * поднимается в кабинке, выходит из неё на вершину, скатывается на лыжах мимо знака «Ба» и встаёт справа от него (лыжница идёт под знаком). История идёт один раз, когда гора появилась на экране.
 * Время и точки пути — в najti.css («Движение»).
 * Ба можно в любой момент взять мышкой или пальцем и перенести по пути — дальше она едет сама (dragAlongPath).
 * Кадров два: широкий и вертикальный для телефона — чтобы и там подписи стояли на своих местах, а не списком.
 * Скринридеру путь отдаёт список на странице.
 */
export function MountainScene() {
  const box = useRef<HTMLDivElement>(null);
  const wide = useRef<SVGSVGElement>(null);
  const tall = useRef<SVGSVGElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setSeen(true);
      },
      { threshold: 0.5 },
    );
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stops = [
      wide.current && dragAlongPath(wide.current, { reach: 48 }),
      // На телефоне Ба в конце стоит у края экрана — там её можно взять и за знак «Ба» рядом.
      tall.current && dragAlongPath(tall.current, { reach: 36, reachEnd: 64 }),
    ];
    return () => stops.forEach((stop) => stop?.());
  }, []);

  const walker = (
    <g className="scene-walker">
      <g className="scene-waddle">
        <Grandma />
      </g>
    </g>
  );
  // Кабинка рисуется поверх лыжницы: на вершине Ба выходит из-за неё, как внизу — из-за знака парковки.
  const cabin = <Cabin />;
  const skier = (
    <g className="scene-skier">
      <g className="scene-step">
        <Grandma />
      </g>
    </g>
  );

  return (
    <div ref={box} className={seen ? "" : "is-waiting"}>
      <svg ref={wide} viewBox="0 0 1440 290" aria-hidden className="scene scene-wide">
        <path
          className="scene-ground"
          d="M-3000 276C-1500 272-400 276 60 272 240 270 380 268 480 236 590 198 660 44 760 44 850 44 900 128 970 168 1030 200 1090 208 1150 208 1240 208 1290 180 1370 150 1470 112 1600 104 1800 104 2600 100 3600 104 4600 102"
        />
        <path className="scene-route scene-walk" d="M148 252c34-14 64 8 98-2 20-6 34-11 56-12" />
        {walker}
        <Parking x={116} y={271} scale={0.8} />
        <Station x={330} y={270} scale={0.8} />
        <path className="scene-route" d="M752 44V22M737 26c10-4 21-4 31-1" />
        <path className="scene-route" d="M330 230C470 164 610 96 752 24" />
        <path className="scene-blue" d="M792 47C860 64 904 120 974 160 1020 184 1056 196 1096 201 1140 206 1200 204 1256 189" />
        {skier}
        {cabin}
        <Ba x={1156} y={203} scale={0.78} />
        <g className="scene-labels">
          <text x={94} y={184}>паркуйся на P1</text>
          <text x={548} y={98} textAnchor="end">вверх на «Чуйском тракте»</text>
          <text className="is-blue" x={790} y={258}>вниз по синей «Кедровой»</text>
        </g>
      </svg>

      <svg ref={tall} viewBox="0 60 390 430" aria-hidden className="scene scene-tall">
        <path
          className="scene-ground"
          d="M-900 476C-300 474 0 478 90 470 160 462 176 380 196 280 212 190 222 100 244 100 262 100 272 150 290 190 308 230 325 250 350 254 375 256 395 240 420 220 520 150 700 140 1200 136"
        />
        <path className="scene-route scene-walk" d="M64 460c10-7 20 3 32-6" />
        {walker}
        <Parking x={40} y={474} scale={0.62} />
        <Station x={118} y={470} scale={0.62} />
        <path className="scene-route" d="M240 98V80M229 82c7-3 15-3 22-1" />
        <path className="scene-route" d="M118 438C158 322 200 202 240 82" />
        <path className="scene-blue" d="M259 102C272 130 280 160 296 190 308 214 320 236 340 245 352 250 362 252 372 251" />
        {skier}
        {cabin}
        <Ba x={322} y={248} scale={0.44} />
        <g className="scene-labels">
          <text x={16} y={392}>паркуйся<tspan x={16} dy={26}>на P1</tspan></text>
          <text x={152} y={208} textAnchor="end">вверх на<tspan x={152} dy={26}>«Чуйском</tspan><tspan x={152} dy={26}>тракте»</tspan></text>
          <text className="is-blue" x={222} y={326}>вниз по синей<tspan x={222} dy={28}>«Кедровой»</tspan></text>
        </g>
      </svg>
    </div>
  );
}

type Spot = { x: number; y: number; scale?: number };
const at = ({ x, y, scale = 1 }: Spot) => `translate(${x} ${y}) scale(${scale})`;

/** Знак парковки; точка привязки — середина низа. */
const Parking = (p: Spot) => (
  <g transform={at(p)} className="scene-route">
    <path className="scene-paper" d="M-26-52c17-4 36-4 51 0 5 17 5 33 1 50-17 4-36 4-52 0-4-17-4-33 0-50Z" />
    <path d="M-8-13v-28c19-4 24 16 1 16" />
  </g>
);

/** Нижняя станция подъёмника. */
const Station = (p: Spot) => (
  <path transform={at(p)} className="scene-route" d="M-25 0v-42c13-5 36-6 48-1l2 41M-34-38c20-15 47-17 67-2" />
);

/** Ба на лыжах лицом вправо; точка привязки — низ лыж. Рисунок контурный, поэтому под ним подложка: тропинка не просвечивает. */
const Grandma = () => (
  <>
    <path className="scene-paper" d="M-18-74c0-12 12-20 28-20s27 8 27 20-10 19-20 19l1 30h-46l13-32c-2-4-3-10-3-17Z" />
    <image href="/brand/logo-0.svg" x={-42} y={-102} width={84} height={104} transform="scale(-1 1)" />
  </>
);

/** Кабинка: место на тросе задаёт CSS. В окне — голова Ба, видна, только пока она едет вверх. */
const Cabin = () => (
  <g className="scene-cabin">
    <path className="scene-route" d="M0-2v16" />
    <path className="scene-route scene-paper" d="M-25 15c16-4 34-4 50 0 5 13 5 29 0 42-16 4-34 4-50 0-5-13-5-29 0-42Z" />
    <svg className="scene-passenger" x={-20} y={16} width={40} height={21} viewBox="17 0 70 37">
      <image href="/brand/logo-0.svg" width={84} height={104} transform="translate(84 0) scale(-1 1)" />
    </svg>
    <path className="scene-route" d="M-27 38h54" />
  </g>
);

/** Пузырь «Ба»; точка привязки — кончик хвостика. */
const Ba = (p: Spot) => (
  <g transform={at(p)}>
    <g transform="translate(-867 -222)">
      <path className="scene-route scene-paper" d="M806 62c34-9 88-9 116 2 20 8 22 36 16 62-8 32-34 50-66 56-2 14-4 26-7 42-5-16-8-28-10-42-36-8-58-36-62-66-2-26 0-46 13-54Z" />
      <image href="/brand/wordmark.svg" x={804} y={82} width={122} height={74} />
    </g>
  </g>
);
