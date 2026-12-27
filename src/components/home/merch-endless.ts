/**
 * Бесконечная верёвка мерча на телефоне.
 *
 * Листается обычной прокруткой по длинной пустой дорожке с точками остановки (.merch-snaps). Сама верёвка
 * (.merch-line) — три одинаковых круга вещей подряд; когда середина экрана уходит на соседний круг, верёвка
 * переставляется ровно на круг. Круги качаются одинаково (merch-physics.ts), поэтому подмены не видно,
 * а прокрутка и её инерция не прерываются. Когда палец отпущен и всё остановилось, прокрутка возвращается
 * к середине дорожки — так до края не долистать.
 */

/** Сколько мест на дорожке. Нечётное число кругов: в середине — начало круга. */
export const SLOTS = 81;

export function startEndless(
  scroller: HTMLElement,
  line: HTMLElement,
  count: number,
  onActive: (index: number) => void,
): () => void {
  const home = Math.floor(SLOTS / count / 2) * count;
  let slot = 0; // ширина места под одну вещь, px
  let position = home; // какое место в середине экрана (дробное, пока листают)
  let touching = false;
  let idle = 0;

  const measure = () => {
    slot = line.getBoundingClientRect().width / (count * 3);
  };

  function place() {
    const lap = Math.round((position - (count - 1) / 2) / count);
    line.style.transform = `translateX(${lap * count * slot}px)`;
    onActive(((Math.round(position) % count) + count) % count);
  }

  function jump(to: number) {
    position = to;
    scroller.scrollLeft = to * slot;
    place();
  }

  function settle() {
    if (touching || !slot) return;
    const laps = Math.round((position - home) / count);
    if (Math.abs(laps) > 2) jump(position - laps * count);
  }
  const settleSoon = () => {
    clearTimeout(idle);
    idle = window.setTimeout(settle, 160);
  };

  function onScroll() {
    if (!slot) return;
    position = scroller.scrollLeft / slot;
    place();
    settleSoon();
  }
  const onTouch = (e: TouchEvent) => {
    touching = e.touches.length > 0;
    if (!touching) settleSoon();
  };

  scroller.classList.add("is-endless");
  measure();
  jump(home);

  let lastWidth = scroller.clientWidth;
  const ro = new ResizeObserver(() => {
    if (scroller.clientWidth === lastWidth) return;
    lastWidth = scroller.clientWidth;
    const nearest = Math.round(position);
    measure();
    jump(nearest);
  });
  ro.observe(scroller);

  // копии вещей за краем экрана ленивая загрузка не видит — грузим все заранее, чтобы при подмене не мигнули
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      line.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
    },
    { rootMargin: "800px 0px" },
  );
  io.observe(scroller);

  scroller.addEventListener("scroll", onScroll, { passive: true });
  scroller.addEventListener("touchstart", onTouch, { passive: true });
  scroller.addEventListener("touchend", onTouch, { passive: true });
  scroller.addEventListener("touchcancel", onTouch, { passive: true });

  return () => {
    clearTimeout(idle);
    ro.disconnect();
    io.disconnect();
    scroller.removeEventListener("scroll", onScroll);
    scroller.removeEventListener("touchstart", onTouch);
    scroller.removeEventListener("touchend", onTouch);
    scroller.removeEventListener("touchcancel", onTouch);
    scroller.classList.remove("is-endless");
    scroller.scrollLeft = 0;
    line.style.transform = "";
  };
}
