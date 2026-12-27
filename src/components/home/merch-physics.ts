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
 * На телефоне (scroller) верёвка бесконечная (merch-endless.ts): считается один круг из трёх вещей, замкнутый
 * сам на себя, а рисуется три раза подряд. Верёвка висит одной дугой, привязанной к экрану: низ всегда в его
 * середине, концы за краями, а вещи едут по дуге — к середине опускаются, к краям поднимаются. Вещи отклоняются от прокрутки по инерции, докачиваются после остановки и висят
 * «вниз» при наклоне телефона.
 */

type Vec = { x: number; y: number };
type Particle = { p: Vec; prev: Vec; invMass: number };

type Hanger = {
  li: HTMLElement;
  fig: HTMLElement;
  tag: HTMLElement;
  copies: { fig: HTMLElement; tag: HTMLElement }[]; // та же вещь на соседних кругах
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
/** Бесконечная верёвка: отрезков на одну вещь (висит посередине) и кругов подряд. */
const SLOT_SEGMENTS = 10;
const LAPS = 3;
/** Дуга, доли высоты верёвки: низ и размах. Те же числа в MerchLine (endlessRopePath) и home.css (--hang). */
const ARC_LOW = 0.7;
const ARC_SWING = 0.42;
/** Как сильно верёвку тянет обратно к дуге. */
const ARC_GRIP = 0.16;
/** Какая доля рывка прокрутки достаётся вещам: 1 — как в жизни, но тогда они взлетают. */
const SCROLL_PULL = 0.14;
/** Предел наклона телефона, который чувствуют вещи (доля силы тяжести вбок). */
const MAX_TILT = 0.35;

export function startMerchPhysics(line: HTMLElement, scroller?: HTMLElement): () => void {
  const svg = line.querySelector<SVGSVGElement>(".merch-rope");
  const ropePath = svg?.querySelector<SVGPathElement>(scroller ? ".rope-endless" : ".rope-single");
  const all = Array.from(line.querySelectorAll<HTMLElement>(".product"));
  const lis = all.filter((li) => !li.classList.contains("is-copy"));
  const SEGMENTS = scroller ? lis.length * SLOT_SEGMENTS : 24;
  if (!svg || !ropePath || !lis.length) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let scale = 0; // от чего считаются силы и скорости
  let lap = 0; // длина круга бесконечной верёвки, px
  let ropeH = 0; // высота верёвки в статичной вёрстке (--rope-h)
  let center = 0; // где на круге середина экрана
  let gravity = 0;
  let tilt = 0; // сила тяжести вбок, доля от gravity
  let nodes: Particle[] = [];
  let segLen = 0;
  let hangers: Hanger[] = [];

  /* Одна верёвка от края до края. */
  function buildSingle(y0: number) {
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
  }

  /* Дуга бесконечной верёвки: волна длиной ровно в круг, поэтому все круги одинаковы, а гребень всегда за экраном. */
  const arcY = (x: number) =>
    ropeH * (ARC_LOW - ARC_SWING * (1 - Math.cos((2 * Math.PI * (x - center)) / lap)));
  /* .merch-line стоит так, что в начале прокрутки в середине экрана четвёртое место (home.css). */
  const viewCenter = () => scroller!.scrollLeft + (3.5 * lap) / lis.length;
  const homeX = (i: number) => (i / SEGMENTS) * lap;

  function buildEndless() {
    center = viewCenter();
    nodes = Array.from({ length: SEGMENTS }, (_, i) => {
      const p = { x: homeX(i), y: arcY(homeX(i)) };
      return { p, prev: { ...p }, invMass: 1 / NODE_MASS };
    });
    let length = 0;
    for (let i = 0; i < SEGMENTS; i++) length += Math.hypot(homeX(1), arcY(homeX(i + 1)) - arcY(homeX(i)));
    segLen = (length / SEGMENTS) * 1.0005; // почти без запаса: верёвка жёсткая, под вещами прогибается едва
  }

  /* Экран сдвинулся — дуга едет за ним. Узлы и вещи переносим вместе со скоростью: от этого они не раскачиваются. */
  function followScreen() {
    if (!lap) return;
    const before = nodes.map((_, i) => arcY(homeX(i)));
    center = viewCenter();
    const shift = nodes.map((_, i) => arcY(homeX(i)) - before[i]);
    const move = (q: Particle, dy: number) => {
      q.p.y += dy;
      q.prev.y += dy;
    };
    nodes.forEach((q, i) => move(q, shift[i]));
    for (const h of hangers) {
      move(h.body, shift[h.node]);
      move(h.tagBody, shift[h.node]);
    }
  }

  /* Замерить вёрстку и собрать модель заново (при загрузке и смене ширины). */
  function build() {
    line.classList.remove("is-live");
    for (const li of all) {
      const fig = li.querySelector<HTMLElement>(".product-hang");
      const tag = li.querySelector<HTMLElement>(".merch-tag");
      if (fig) fig.style.transform = "";
      if (tag) tag.style.transform = "";
    }

    width = line.clientWidth;
    ropeH = svg!.getBoundingClientRect().height;
    scale = scroller ? 2.286 * scroller.clientWidth : width;
    lap = scroller ? width / LAPS : 0;
    gravity = 2.4 * scale; // период качания вещи ~1 с при любой ширине экрана
    const y0 = (10 / 80) * ropeH;
    if (scroller) buildEndless();
    else buildSingle(y0);

    hangers = lis.map((li, index) => {
      const fig = li.querySelector<HTMLElement>(".product-hang")!;
      const pin = li.querySelector<SVGSVGElement>(".merch-pin")!;
      const item = li.querySelector<HTMLElement>(".product-item")!;
      const tag = li.querySelector<HTMLElement>(".merch-tag")!;
      const t = parseFloat(getComputedStyle(li).getPropertyValue("--t")) || 0.5;
      const mass = parseFloat(li.dataset.mass ?? "1");
      const node = scroller ? index * SLOT_SEGMENTS + SLOT_SEGMENTS / 2 : Math.round(t * SEGMENTS);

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
      const hanger = {
        li,
        fig,
        tag,
        copies: all
          .filter((other) => other !== li && scroller && all.indexOf(other) % lis.length === index)
          .map((other) => ({
            fig: other.querySelector<HTMLElement>(".product-hang")!,
            tag: other.querySelector<HTMLElement>(".merch-tag")!,
          })),
        node,
        body: { p: bodyP, prev: { ...bodyP }, invMass: 1 / (NODE_MASS * mass) },
        len,
        tagBody: { p: tagP, prev: { ...tagP }, invMass: 1 },
        tagLen,
        figLeft: fig.offsetLeft - lap, // настоящие вещи — на среднем круге, считается первый
        figTop: fig.offsetTop,
        pinX,
        pinY,
        tagPivot,
        rest: { ...bodyP },
        halfW: fig.offsetWidth / 2,
        halfH: item.offsetHeight / 2,
        angle: 0,
      };
      for (const el of [hanger, ...hanger.copies]) {
        el.fig.style.transformOrigin = `${pinX}px ${pinY}px`;
        el.tag.style.transformOrigin = `50% ${knotY}px`;
      }
      return hanger;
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

  /* Держать две точки на расстоянии len; сдвиг делится обратно пропорционально массам.
     shift — на сколько b на самом деле правее: так последний узел круга связан с первым узлом следующего. */
  function link(a: Particle, b: Particle, len: number, shift = 0) {
    const w = a.invMass + b.invMass;
    if (!w) return;
    const dx = b.p.x + shift - a.p.x;
    const dy = b.p.y - a.p.y;
    const d = Math.hypot(dx, dy) || 1e-6;
    const k = (d - len) / d / w;
    a.p.x += dx * k * a.invMass;
    a.p.y += dy * k * a.invMass;
    b.p.x -= dx * k * b.invMass;
    b.p.y -= dy * k * b.invMass;
  }

  function linkRope(i: number) {
    if (lap && i === SEGMENTS - 1) link(nodes[i], nodes[0], segLen, lap);
    else link(nodes[i], nodes[i + 1], segLen);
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
    if (lap) {
      nodes.forEach((q, i) => {
        integrate(q, damping * 0.94);
        q.p.y -= gravity * STEP * STEP; // собственный вес верёвки уже учтён формой дуги
        q.p.x += (homeX(i) - q.p.x) * ARC_GRIP;
        q.p.y += (arcY(homeX(i)) - q.p.y) * ARC_GRIP;
      });
    } else {
      for (const q of nodes) if (q.invMass) integrate(q, damping * 1.008); // верёвка чуть упруже — передаёт рывок соседям
    }
    for (const h of hangers) {
      integrate(h.body, damping);
      if (drag?.h === h) {
        // вещь в руке тянется к курсору, как на пружинке; дальше, чем пускает верёвка, не уйдёт
        h.body.p.x += (drag.target.x - h.body.p.x) * 0.35;
        h.body.p.y += (drag.target.y - h.body.p.y) * 0.35;
      }
      limitSpeed(h.body, scale * 0.03);
      integrate(h.tagBody, damping * 0.985);
    }

    // проходы туда и обратно — так длинная цепочка быстрее становится нерастяжимой
    for (let it = 0; it < ITERATIONS; it++) {
      if (it % 2) for (let i = SEGMENTS - 1; i >= 0; i--) linkRope(i);
      else for (let i = 0; i < SEGMENTS; i++) linkRope(i);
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
    const count = lap ? SEGMENTS * LAPS : SEGMENTS;
    const at = (i: number): Vec => {
      if (!lap) return nodes[i].p;
      const { x, y } = nodes[i % SEGMENTS].p;
      return { x: x + Math.floor(i / SEGMENTS) * lap, y };
    };
    const first = at(0);
    let d = `M${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
    for (let i = 1; i < count; i++) {
      const a = at(i);
      const b = at(i + 1);
      d += `Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
    }
    const last = at(count);
    d += `L${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
    ropePath!.setAttribute("d", d);

    for (const h of hangers) {
      const n = nodes[h.node].p;
      const dx = n.x - (h.figLeft + h.pinX);
      const dy = n.y - (h.figTop + h.pinY);
      const figMove = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${h.angle.toFixed(4)}rad)`;
      const tagAngle = angleOf(tagAnchor(h), h.tagBody.p);
      const tagMove = `rotate(${(tagAngle - h.angle).toFixed(4)}rad)`;
      for (const el of [h, ...h.copies]) {
        el.fig.style.transform = figMove;
        el.tag.style.transform = tagMove;
      }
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
    let moved = scroller.scrollLeft - scrollX;
    moved -= Math.round(moved / lap) * lap; // возврат к середине дорожки — не рывок
    const v = (moved / dt) * STEP;
    const pull = Math.max(-40, Math.min(40, v - scrollV)) * SCROLL_PULL;
    scrollX = scroller.scrollLeft;
    scrollV = v;
    for (const h of hangers) h.body.prev.x -= pull;
  }

  function frame(now: number) {
    followScreen();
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
    // без качания, но верёвка и при листании должна висеть дугой
    const settle = () => {
      followScreen();
      for (let i = 0; i < 10; i++) step(0.5);
      render();
    };
    scroller?.addEventListener("scroll", settle, { passive: true });
    return () => {
      alive = false;
      scroller?.removeEventListener("scroll", settle);
      ro.disconnect();
    };
  }

  /* ── телефон: палец листает, поэтому вещи не тянут, а толкают касанием ──── */

  const push = (h: Hanger, dir: number) => {
    h.body.prev.x -= dir * scale * 0.0014;
    h.tagBody.prev.x += dir * scale * 0.0006;
  };
  function onTap(e: MouseEvent) {
    const li = (e.target as Element).closest<HTMLElement>(".product");
    if (!li) return;
    const h = hangers[all.indexOf(li) % hangers.length];
    const box = li.getBoundingClientRect();
    // толкнули слева — качнулась вправо
    push(h, e.clientX < box.left + box.width / 2 ? 2 : -2);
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
  }, { threshold: scroller ? 0.3 : 0 });
  io.observe(scroller ?? line);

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
