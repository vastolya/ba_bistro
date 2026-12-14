"use client";
/* eslint-disable @next/next/no-img-element -- векторный рисунок, оптимизатор не нужен */

import { useEffect, useRef } from "react";
import { CAT_VIEWBOX, catEyes } from "./cat-eyes";

/** Скорость, с которой зрачки догоняют курсор (доля пути за кадр). */
const FOLLOW = 0.16;
/** На каком расстоянии (в ширинах рисунка) от глаза взгляд упирается в край. */
const FULL_REACH_AT = 0.35;

/**
 * Продолжения линий стола за края рисунка (координаты — те же единицы viewBox, что у кота, со сдвигом:
 * у левого куска край рисунка — x = 3000, у правого — x = 0). Кусок длиной 3000 единиц перекрывает
 * поля любого экрана; лишнее обрезает .home. Начало каждой линии заходит на конец нарисованной.
 */
const TABLE_LINES = {
  left: [
    "M3018 727 C3003 726 2980 723 2928 722 C2877 721 2772 721 2709 722 C2646 723 2593 729 2548 728 C2503 727 2480 721 2437 718 C2394 716 2344 717 2290 713 C2236 710 2164 700 2111 697 C2059 694 2027 692 1975 694 C1923 696 1865 706 1798 711 C1731 716 1651 725 1575 724 C1499 723 1413 705 1341 704 C1269 703 1196 713 1144 718 C1092 723 1088 732 1029 735 C970 738 860 736 789 735 C719 734 660 729 606 731 C552 733 527 745 464 746 C402 747 306 738 231 738 C156 738 52 745 13 745 C-25 745 2 741 0 740",
    "M3006 991 C2990 989 2949 983 2909 981 C2869 979 2808 979 2766 979 C2725 979 2706 973 2660 979 C2614 985 2557 1013 2488 1015 C2420 1018 2326 997 2249 994 C2173 991 2094 997 2029 997 C1964 997 1925 993 1859 995 C1793 997 1703 1012 1633 1008 C1563 1005 1508 980 1439 974 C1370 968 1272 970 1217 971 C1163 972 1163 980 1112 981 C1061 982 958 981 909 979 C860 977 857 969 819 969 C782 969 746 978 684 978 C622 978 517 970 446 969 C375 968 317 969 258 970 C199 971 136 972 93 975 C50 978 16 984 0 986",
  ],
  right: [
    "M-6 837 C29 837 136 834 206 834 C276 834 353 837 412 837 C471 837 511 835 560 832 C610 829 651 825 709 820 C767 815 852 801 908 801 C964 801 997 816 1045 820 C1094 824 1158 823 1199 823 C1240 823 1241 820 1291 819 C1341 818 1427 815 1498 818 C1569 821 1660 832 1715 837 C1770 842 1777 846 1830 846 C1883 847 1969 840 2033 840 C2097 840 2157 841 2214 844 C2271 847 2317 852 2373 857 C2429 862 2496 871 2550 872 C2604 873 2653 866 2695 865 C2738 864 2754 868 2805 867 C2856 866 2968 859 3000 857",
    "M-28 1253 C7 1252 114 1244 183 1249 C252 1254 315 1278 385 1281 C455 1284 546 1270 602 1266 C658 1262 663 1259 722 1258 C782 1257 895 1259 959 1261 C1023 1263 1048 1263 1105 1269 C1162 1275 1251 1296 1299 1297 C1347 1298 1338 1282 1392 1275 C1446 1268 1556 1255 1622 1253 C1688 1252 1733 1265 1788 1266 C1843 1267 1891 1258 1954 1259 C2017 1261 2104 1274 2164 1275 C2224 1276 2252 1266 2314 1263 C2376 1260 2479 1257 2538 1257 C2598 1258 2620 1264 2671 1266 C2722 1268 2796 1266 2843 1269 C2890 1272 2927 1286 2953 1282 C2979 1279 2992 1254 3000 1248",
  ],
} as const;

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
      {(["left", "right"] as const).map((side) => (
        <svg
          key={side}
          className={`table-lines table-lines-${side}`}
          viewBox={`0 0 3000 ${CAT_VIEWBOX.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          {TABLE_LINES[side].map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
      ))}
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
