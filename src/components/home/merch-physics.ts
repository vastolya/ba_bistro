/**
 * Физика бельевой верёвки для MerchLine.
 *
 * Верёвка — цепочка узлов (интегрирование Верле + жёсткие связи одинаковой длины), концы закреплены
 * у краёв блока. Каждая вещь — тяжёлая точка на жёсткой «палке» от своего узла: это маятник, который
 * своим весом оттягивает верёвку. Бирка — лёгкий маятник от низа вещи. Связи решаются с учётом масс,
 * поэтому если тянуть одну вещь, тянется верёвка, и остальные вещи начинают болтаться сами.
 *
 * DOM не перестраивается: каждая вещь остаётся на своём месте в вёрстке, а симуляция двигает её
 * через transform (сдвиг + поворот вокруг прищепки). Верёвка — путь SVG по узлам.
 *
 * На телефоне (scroller) верёвка длиннее экрана, её листают вбок обычной прокруткой. Вещи при этом
 * отклоняются по инерции, докачиваются после остановки и висят «вниз» при наклоне телефона.
 */

type Vec = { x: number; y: number };
type Particle = { p: Vec; prev: Vec; invMass: number };

type Hanger = {
  li: HTMLElement;
  fig: HTMLElement;
  tag: HTMLElement;
  node: number; // индекс узла верёвки с прищепкой
  body: Particle; // центр масс вещи
  len: number; // от прищепки до центра масс
  tagBody: Particle;
  tagLen: number; // от точки крепления нитки до центра бирки
  // геометрия из вёрстки (без transform)
  figLeft: number;
  figTop: number;
  pinX: number;
  pinY: number;
  tagPivot: Vec; // точка крепления нитки относительно прищепки, в системе вещи
  rest: Vec; // где центр масс висит в покое — чтобы не утащить вещь за край
  halfW: number;
  halfH: number;
  angle: number;
};

const ITERATIONS = 60;
const STEP = 1 / 60;
const NODE_MASS = 1;
/** Какая доля рывка прокрутки достаётся вещам: 1 — как в жизни, но тогда они взлетают. */
const SCROLL_PULL = 0.14;
/** Предел наклона телефона, который чувствуют вещи (доля силы тяжести вбок). */
const MAX_TILT = 0.35;

export function startMerchPhysics(line: HTMLElement, scroller?: HTMLElement): () => void {
  // 32 на телефоне: тогда центры вещей (7/32, 16/32, 25/32) попадают ровно в узлы — и в центр экрана
  const SEGMENTS = scroller ? 32 : 24;
  const svg = line.querySelector<SVGSVGElement>(".merch-rope");
  const ropePath = svg?.querySelector("path");
  const lis = Array.from(line.querySelectorAll<HTMLElement>(".product"));
  if (!svg || !ropePath || !lis.length) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let gravity = 0;
  let tilt = 0; // сила тяжести вбок, доля от gravity
  let nodes: Particle[] = [];
  let segLen = 0;
  let hangers: Hanger[] = [];

  /* Замерить вёрстку и собрать модель заново (при загрузке и смене ширины). */
  function build() {
    line.classList.remove("is-live");
    for (const li of lis) {
      const fig = li.querySelector<HTMLElement>(".product-hang");
      const tag = li.querySelector<HTMLElement>(".merch-tag");
      if (fig) fig.style.transform = "";
      if (tag) tag.style.transform = "";
    }

    width = line.clientWidth;
    const ropeH = svg!.getBoundingClientRect().height; // высота верёвки в статичной вёрстке (--rope-h)
    gravity = 2.4 * width; // период качания вещи ~1 с при любой ширине экрана
    const y0 = (10 / 80) * ropeH;
    const sag = 0.35 * ropeH; // вес вещей добавит провиса — в итоге примерно как в статичной вёрстке
    // длина верёвки — как у параболы с таким провисанием; вес вещей натянет её в цепную линию
    const span = width + 8;
    const length = span * (1 + (8 / 3) * (sag / span) ** 2);
    segLen = length / SEGMENTS;
    nodes = Array.from({ length: SEGMENTS + 1 }, (_, i) => {
      const t = i / SEGMENTS;
      const p = { x: -4 + t * span, y: y0 + 4 * sag * t * (1 - t) };
      const fixed = i === 0 || i === SEGMENTS;
      return { p, prev: { ...p }, invMass: fixed ? 0 : 1 / NODE_MASS };
    });

    hangers = lis.map((li) => {
      const fig = li.querySelector<HTMLElement>(".product-hang")!;
      const pin = li.querySelector<SVGSVGElement>(".merch-pin")!;
      const item = li.querySelector<HTMLElement>(".product-item")!;
      const tag = li.querySelector<HTMLElement>(".merch-tag")!;
      const t = parseFloat(getComputedStyle(li).getPropertyValue("--t")) || 0.5;
      const mass = parseFloat(li.dataset.mass ?? "1");
      const node = Math.round(t * SEGMENTS);

      const pinX = fig.offsetWidth / 2;
      // у SVG нет offsetTop — берём рамки (transform сейчас снят, так что это место в вёрстке)
      const pinRect = pin.getBoundingClientRect();
      const pinY = pinRect.top - fig.getBoundingClientRect().top + pinRect.height * 0.37; // пружинка — тут проходит верёвка
      const len = Math.max(10, item.offsetTop + item.offsetHeight / 2 - pinY);
      // нитка (::after) кончается у дырочки; её верх — точка, где бирка привязана к вещи
      const thread = getComputedStyle(tag, "::after");
      const knotY = tag.offsetHeight - (parseFloat(thread.bottom) || 0) - (parseFloat(thread.height) || 0);
      const tagPivot = { x: tag.offsetLeft + tag.offsetWidth / 2 - pinX, y: tag.offsetTop + knotY - pinY };
      const tagLen = tag.offsetHeight / 2 - knotY;

      const n = nodes[node].p;
      const bodyP = { x: n.x, y: n.y + len };
      const tagAnchor = { x: n.x + tagPivot.x, y: n.y + tagPivot.y };
      const tagP = { x: tagAnchor.x, y: tagAnchor.y + tagLen };
      fig.style.transformOrigin = `${pinX}px ${pinY}px`;
      tag.style.transformOrigin = `50% ${knotY}px`;
      return {
        li,
        fig,
        tag,
        node,
        body: { p: bodyP, prev: { ...bodyP }, invMass: 1 / (NODE_MASS * mass) },
        len,
        tagBody: { p: tagP, prev: { ...tagP }, invMass: 1 },
        tagLen,
        figLeft: fig.offsetLeft,
        figTop: fig.offsetTop,
        pinX,
        pinY,
        tagPivot,
        rest: { ...bodyP },
        halfW: fig.offsetWidth / 2,
        halfH: item.offsetHeight / 2,
        angle: 0,
      };
    });

    // дать всему провиснуть и успокоиться до первого кадра
    for (let i = 0; i < 400; i++) step(0.9);
    for (const h of hangers) h.rest = { ...h.body.p };
    render();
    line.classList.add("is-live");
  }

  /* ── симуляция ─────────────────────────────────────────────────────────── */

  let drag: { h: Hanger; offset: Vec; target: Vec } | null = null;

  function integrate(q: Particle, damping: number) {
    const vx = (q.p.x - q.prev.x) * damping;
    const vy = (q.p.y - q.prev.y) * damping;
    q.prev.x = q.p.x;
    q.prev.y = q.p.y;
    q.p.x += vx + gravity * tilt * STEP * STEP;
    q.p.y += vy + gravity * STEP * STEP;
  }

  /* Держать две точки на расстоянии len; сдвиг делится обратно пропорционально массам. */
  function link(a: Particle, b: Particle, len: number) {
    const w = a.invMass + b.invMass;
    if (!w) return;
    const dx = b.p.x - a.p.x;
    const dy = b.p.y - a.p.y;
    const d = Math.hypot(dx, dy) || 1e-6;
    const k = (d - len) / d / w;
    a.p.x += dx * k * a.invMass;
    a.p.y += dy * k * a.invMass;
    b.p.x -= dx * k * b.invMass;
    b.p.y -= dy * k * b.invMass;
  }

  function limitSpeed(q: Particle, max: number) {
    const vx = q.p.x - q.prev.x;
    const vy = q.p.y - q.prev.y;
    const v = Math.hypot(vx, vy);
    if (v > max) {
      q.prev.x = q.p.x - (vx / v) * max;
      q.prev.y = q.p.y - (vy / v) * max;
    }
  }

  const angleOf = (from: Vec, to: Vec) => Math.atan2(-(to.x - from.x), to.y - from.y);

  /* Точка крепления нитки бирки в мире: прищепка + повёрнутый вектор до низа вещи. */
  function tagAnchor(h: Hanger): Vec {
    const n = nodes[h.node].p;
    const c = Math.cos(h.angle);
    const s = Math.sin(h.angle);
    return { x: n.x + h.tagPivot.x * c - h.tagPivot.y * s, y: n.y + h.tagPivot.x * s + h.tagPivot.y * c };
  }

  /* damping — сопротивление воздуха: ткань и бумага быстро гасят качание, верёвка — ещё быстрее. */
  function step(damping = 0.985) {
    for (const q of nodes) if (q.invMass) integrate(q, damping * 1.008); // верёвка чуть упруже — передаёт рывок соседям
    for (const h of hangers) {
      integrate(h.body, damping);
      if (drag?.h === h) {
        // вещь в руке тянется к курсору, как на пружинке; дальше, чем пускает верёвка, не уйдёт
        h.body.p.x += (drag.target.x - h.body.p.x) * 0.35;
        h.body.p.y += (drag.target.y - h.body.p.y) * 0.35;
      }
      limitSpeed(h.body, width * 0.03);
      integrate(h.tagBody, damping * 0.985);
    }

    // проходы туда и обратно — так длинная цепочка быстрее становится нерастяжимой
    for (let it = 0; it < ITERATIONS; it++) {
      if (it % 2) for (let i = SEGMENTS - 1; i >= 0; i--) link(nodes[i], nodes[i + 1], segLen);
      else for (let i = 0; i < SEGMENTS; i++) link(nodes[i], nodes[i + 1], segLen);
      for (const h of hangers) link(nodes[h.node], h.body, h.len);
    }

    for (const h of hangers) {
      h.angle = angleOf(nodes[h.node].p, h.body.p);
      // бирка висит на нитке от низа вещи; саму вещь она не тянет
      const a = tagAnchor(h);
      const dx = h.tagBody.p.x - a.x;
      const dy = h.tagBody.p.y - a.y;
      const d = Math.hypot(dx, dy) || 1e-6;
      h.tagBody.p.x = a.x + (dx / d) * h.tagLen;
      h.tagBody.p.y = a.y + (dy / d) * h.tagLen;
    }
  }

  /* ── отрисовка ─────────────────────────────────────────────────────────── */

  function render() {
    svg!.setAttribute("viewBox", `0 0 ${width} ${line.clientHeight}`);
    svg!.setAttribute("preserveAspectRatio", "none");
    let d = `M${nodes[0].p.x.toFixed(1)} ${nodes[0].p.y.toFixed(1)}`;
    for (let i = 1; i < SEGMENTS; i++) {
      const a = nodes[i].p;
      const b = nodes[i + 1].p;
      d += `Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
    }
    const last = nodes[SEGMENTS].p;
    d += `L${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
    ropePath!.setAttribute("d", d);

    for (const h of hangers) {
      const n = nodes[h.node].p;
      const dx = n.x - (h.figLeft + h.pinX);
      const dy = n.y - (h.figTop + h.pinY);
      h.fig.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${h.angle.toFixed(4)}rad)`;
      const tagAngle = angleOf(tagAnchor(h), h.tagBody.p);
      h.tag.style.transform = `rotate(${(tagAngle - h.angle).toFixed(4)}rad)`;
    }
  }

  /* ── цикл: работает, только пока блок на экране и что-то движется ───────── */

  let raf = 0;
  let last = 0;
  let acc = 0;
  let still = 0;
  let visible = false;

  function energy() {
    let e = 0;
    for (const h of hangers) {
      e += Math.abs(h.body.p.x - h.body.prev.x) + Math.abs(h.body.p.y - h.body.prev.y);
      e += Math.abs(h.tagBody.p.x - h.tagBody.prev.x) + Math.abs(h.tagBody.p.y - h.tagBody.prev.y);
    }
    return e;
  }

  let scrollX = 0;
  let scrollV = 0; // px за шаг симуляции

  /* Верёвку дёрнули прокруткой: вещи отстают, а при остановке пролетают дальше. */
  function feelScroll(dt: number) {
    if (!scroller || dt <= 0) return;
    const v = ((scroller.scrollLeft - scrollX) / dt) * STEP;
    const pull = Math.max(-40, Math.min(40, v - scrollV)) * SCROLL_PULL;
    scrollX = scroller.scrollLeft;
    scrollV = v;
    for (const h of hangers) h.body.prev.x -= pull;
  }

  function frame(now: number) {
    feelScroll((now - last) / 1000);
    acc += Math.min(0.05, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      step();
      acc -= STEP;
    }
    render();
    still = drag || energy() > 0.05 ? 0 : still + 1;
    raf = visible && still < 30 ? requestAnimationFrame(frame) : 0;
  }

  function wake() {
    if (reduced || raf || !visible) return;
    still = 0;
    scrollV = 0;
    scrollX = scroller?.scrollLeft ?? 0;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  /* ── руки ──────────────────────────────────────────────────────────────── */

  const local = (e: PointerEvent): Vec => {
    const r = line.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  let lastPointer: Vec | null = null;

  function onDown(e: PointerEvent) {
    if (e.button !== 0) return;
    const li = (e.target as Element).closest<HTMLElement>(".product");
    const h = hangers.find((x) => x.li === li);
    if (!h) return;
    const p = local(e);
    drag = { h, offset: { x: p.x - h.body.p.x, y: p.y - h.body.p.y }, target: { ...h.body.p } };
    h.fig.setPointerCapture(e.pointerId);
    line.classList.add("is-dragging");
    e.preventDefault();
    wake();
  }

  function onMove(e: PointerEvent) {
    const p = local(e);
    if (drag) {
      // не дальше трети ширины от места в покое — чтобы вещь не утащили за край
      const max = width * 0.22;
      let x = p.x - drag.offset.x;
      let y = p.y - drag.offset.y;
      const dx = x - drag.h.rest.x;
      const dy = y - drag.h.rest.y;
      const d = Math.hypot(dx, dy);
      if (d > max) {
        x = drag.h.rest.x + (dx / d) * max;
        y = drag.h.rest.y + (dy / d) * max;
      }
      drag.target = { x, y };
    } else if (lastPointer && e.pointerType === "mouse") {
      // провели курсором по вещи или бирке — толкнули её по ходу движения
      const vx = p.x - lastPointer.x;
      const vy = p.y - lastPointer.y;
      let pushed = false;
      for (const h of hangers) {
        for (const [q, hw, hh] of [
          [h.body, h.halfW, h.halfH],
          [h.tagBody, h.halfW * 0.6, h.tagLen * 0.6],
        ] as const) {
          if (Math.abs(p.x - q.p.x) < hw && Math.abs(p.y - q.p.y) < hh) {
            // лёгкое касание, а не удар: доля скорости курсора, и та ограничена
            const k = q === h.body ? 0.007 : 0.016;
            q.prev.x -= Math.max(-8, Math.min(8, vx)) * k;
            q.prev.y -= Math.max(-8, Math.min(8, vy)) * k * 0.5;
            pushed = true;
          }
        }
      }
      if (pushed) wake();
    }
    lastPointer = p;
  }

  function onUp() {
    if (!drag) return;
    drag = null;
    line.classList.remove("is-dragging");
    wake();
  }

  function onLeave() {
    lastPointer = null;
  }

  build();

  let lastWidth = width;
  const rebuild = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    drag = null;
    build();
  };
  const ro = new ResizeObserver(() => {
    if (Math.abs(line.clientWidth - lastWidth) < 1) return;
    lastWidth = line.clientWidth;
    rebuild();
  });
  ro.observe(line);
  // рукописный шрифт бирок мог догрузиться позже — бирки стали другого размера
  let alive = true;
  document.fonts?.ready.then(() => alive && rebuild());

  if (reduced) {
    return () => {
      alive = false;
      ro.disconnect();
    };
  }

  /* ── телефон: палец листает, поэтому вещи не тянут, а толкают касанием ──── */

  const push = (h: Hanger, dir: number) => {
    h.body.prev.x -= dir * width * 0.0014;
    h.tagBody.prev.x += dir * width * 0.0006;
  };
  function onTap(e: MouseEvent) {
    const h = hangers.find((x) => x.li.contains(e.target as Node));
    if (!h) return;
    // толкнули слева — качнулась вправо
    push(h, e.clientX - line.getBoundingClientRect().left < h.body.p.x ? 2 : -2);
    wake();
  }
  /* На айфоне данные идут, только если посетитель разрешил датчик на обложке (HeroTilt). */
  function onTilt(e: DeviceOrientationEvent) {
    if (e.beta === null || e.gamma === null || (screen.orientation?.angle ?? 0) !== 0) return;
    const side = Math.cos((e.beta * Math.PI) / 180) * Math.sin((e.gamma * Math.PI) / 180);
    const next = Math.max(-MAX_TILT, Math.min(MAX_TILT, side));
    if (Math.abs(next - tilt) < 0.015) return; // дрожание руки
    tilt += (next - tilt) * 0.2;
    wake();
  }

  if (scroller) {
    scroller.addEventListener("scroll", wake, { passive: true });
    line.addEventListener("click", onTap);
  } else {
    line.addEventListener("pointerdown", onDown);
    line.addEventListener("pointermove", onMove);
    line.addEventListener("pointerup", onUp);
    line.addEventListener("pointercancel", onUp);
    line.addEventListener("pointerleave", onLeave);
  }

  let greeted = false;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (scroller) {
      window.removeEventListener("deviceorientation", onTilt);
      if (visible) window.addEventListener("deviceorientation", onTilt);
      if (visible && !greeted) {
        greeted = true;
        hangers.forEach((h) => push(h, 1)); // показались на экране — чуть качнулись
      }
    }
    if (visible) wake();
  }, { threshold: scroller ? 0.15 : 0 });
  io.observe(line);

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    line.classList.remove("is-live", "is-dragging");
    scroller?.removeEventListener("scroll", wake);
    window.removeEventListener("deviceorientation", onTilt);
    line.removeEventListener("click", onTap);
    ro.disconnect();
    line.removeEventListener("pointerdown", onDown);
    line.removeEventListener("pointermove", onMove);
    line.removeEventListener("pointerup", onUp);
    line.removeEventListener("pointercancel", onUp);
    line.removeEventListener("pointerleave", onLeave);
  };
}
