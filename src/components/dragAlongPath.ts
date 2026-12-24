/**
 * Ба на горе можно взять пальцем или мышкой и перенести в другое место пути; отпустишь — едет дальше до конца.
 * Весь показ — CSS-анимации с общим началом (najti.css, «Движение»), поэтому перенос — это перемотка:
 * ищем на пути ближайшую к пальцу точку и ставим всем анимациям её время. Кабинка, лыжи и переодевание — сами собой.
 */

/** Когда и в каком виде Ба на экране: мс от начала показа и точка её середины внутри рисунка. Время — из najti.css. */
const legs = [
  { selector: ".scene-walker", from: 300, to: 1950, middle: -50 },
  { selector: ".scene-cabin", from: 2200, to: 3980, middle: 30 },
  { selector: ".scene-skier", from: 4200, to: 7100, middle: -50 },
];
const START = legs[0].from;
const END = legs[legs.length - 1].to;
const STEP = 40; // мс между замерами пути
const REACH_PX = 32; // меньше этого на экране пальцем не попасть, как бы мелко ни был нарисован кадр

type Point = { x: number; y: number };
type Stop = Point & { time: number };

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function seek(animations: Animation[], time: number) {
  for (const animation of animations) animation.currentTime = time;
}

function play(animations: Animation[]) {
  for (const animation of animations) {
    const end = Number(animation.effect?.getComputedTiming().endTime ?? 0);
    // play() у закончившейся анимации начал бы её заново.
    if (Number(animation.currentTime) < end) animation.play();
    else animation.finish();
  }
}

/** Середина Ба (или кабинки) в координатах рисунка. */
function middleOf(element: Element, middle: number): Point {
  const { x, y } = new DOMMatrix(getComputedStyle(element).transform).transformPoint({ x: 0, y: middle });
  return { x, y };
}

/** Путь Ба, снятый с самих анимаций: по списку точек на каждый отрезок. */
function measure(svg: SVGSVGElement, animations: Animation[]): Stop[][] {
  return legs.map(({ selector, from, to, middle }) => {
    const element = svg.querySelector(selector)!;
    const stops: Stop[] = [];
    for (let time = from; ; time = Math.min(time + STEP, to)) {
      seek(animations, time);
      stops.push({ ...middleOf(element, middle), time });
      if (time === to) return stops;
    }
  });
}

/** Где Ба сейчас, пока показ стоит на time. */
function placeNow(svg: SVGSVGElement, time: number): Point {
  const leg = legs.findLast(({ from }) => time >= from) ?? legs[0];
  return middleOf(svg.querySelector(leg.selector)!, leg.middle);
}

/** Время ближайшей к пальцу точки пути. Дальний по времени участок чуть «дороже», чтобы Ба не мигала между двумя равными. */
function nearestTime(path: Stop[][], point: Point, now: number): number {
  let best = { cost: Infinity, time: now };
  for (const stops of path) {
    for (let i = 1; i < stops.length; i++) {
      const [a, b] = [stops[i - 1], stops[i]];
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const along = ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1);
      const share = Math.min(1, Math.max(0, along));
      const time = a.time + (b.time - a.time) * share;
      const cost = distance(point, { x: a.x + dx * share, y: a.y + dy * share }) + (Math.abs(time - now) > 600 ? 8 : 0);
      if (cost < best.cost) best = { cost, time };
    }
  }
  return best.time;
}

/** reach — насколько близко к Ба надо попасть, в единицах viewBox; reachEnd — то же, когда она уже доехала. */
export function dragAlongPath(svg: SVGSVGElement, { reach, reachEnd = reach }: { reach: number; reachEnd?: number }): () => void {
  let path: Stop[][] | undefined;
  // Закончившиеся анимации браузер может больше не отдавать, поэтому запоминаем их, пока они идут.
  let known: Animation[] = [];
  const collect = () => {
    const current = svg.getAnimations({ subtree: true });
    // idle — анимация снята: рисунок скрывали или показ начали заново.
    known = [...new Set([...known.filter((animation) => animation.playState !== "idle"), ...current])];
    return known;
  };
  let drag: { id: number; animations: Animation[]; time: number; offset: Point } | undefined;

  const toScene = (event: PointerEvent): Point =>
    new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM()!.inverse());

  /** Ба под указателем? Тогда — всё, что нужно, чтобы её взять. */
  const find = (event: PointerEvent) => {
    // Пусто, если в системе выключены анимации: тогда Ба просто стоит внизу.
    const animations = collect();
    if (!animations.length) return;
    const time = Math.min(END, Math.max(...animations.map((animation) => Number(animation.currentTime))));
    if (time < START) return; // показ ещё не начался
    const start = toScene(event);
    const place = placeNow(svg, time);
    const near = Math.max(time >= END ? reachEnd : reach, REACH_PX / svg.getScreenCTM()!.a);
    return distance(start, place) > near ? undefined : { animations, time, start, place };
  };

  const down = (event: PointerEvent) => {
    if (drag || event.button !== 0) return;
    const found = find(event);
    if (!found) return;
    const { animations, time, start, place } = found;
    for (const animation of animations) animation.pause();
    path ??= measure(svg, animations);
    seek(animations, time);
    svg.setPointerCapture(event.pointerId);
    svg.style.cursor = "grabbing";
    drag = { id: event.pointerId, animations, time, offset: { x: place.x - start.x, y: place.y - start.y } };
  };

  const move = (event: PointerEvent) => {
    if (!drag && event.pointerType === "mouse") svg.style.cursor = find(event) ? "grab" : "";
    if (!path || drag?.id !== event.pointerId) return;
    const finger = toScene(event);
    drag.time = nearestTime(path, { x: finger.x + drag.offset.x, y: finger.y + drag.offset.y }, drag.time);
    seek(drag.animations, drag.time);
  };

  const up = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return;
    const { animations } = drag;
    drag = undefined;
    svg.style.cursor = "";
    play(animations);
  };

  // Ба в руке — страница не прокручивается и текст не выделяется; мимо неё — всё как обычно.
  // pointerdown приходит раньше touchstart и mousedown.
  const holdPage = (event: Event) => {
    if (drag && event.cancelable) event.preventDefault();
  };

  svg.addEventListener("animationstart", collect);
  svg.addEventListener("pointerdown", down);
  svg.addEventListener("pointermove", move);
  svg.addEventListener("pointerup", up);
  svg.addEventListener("pointercancel", up);
  svg.addEventListener("touchstart", holdPage, { passive: false });
  svg.addEventListener("mousedown", holdPage);
  return () => {
    svg.removeEventListener("animationstart", collect);
    svg.removeEventListener("pointerdown", down);
    svg.removeEventListener("pointermove", move);
    svg.removeEventListener("pointerup", up);
    svg.removeEventListener("pointercancel", up);
    svg.removeEventListener("touchstart", holdPage);
    svg.removeEventListener("mousedown", holdPage);
    if (drag) play(drag.animations);
  };
}
