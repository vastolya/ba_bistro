"use client";
/* eslint-disable @next/next/no-img-element -- фото уже нарезаны под srcset, как в прототипе */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { GalleryLightbox, type LightboxPhoto } from "./GalleryLightbox";

type Photo = LightboxPhoto;

const photos: Photo[] = [
  { src: "/images/story-kitchen-320.webp", srcSet: "/images/story-kitchen-240.webp 240w, /images/story-kitchen-320.webp 320w, /images/story-kitchen-560.webp 560w", alt: "Семейная кухня ресторана БА" },
  { src: "/images/story-portrait-320.webp", srcSet: "/images/story-portrait-240.webp 240w, /images/story-portrait-320.webp 320w, /images/story-portrait-560.webp 560w, /images/story-portrait-800.webp 800w", alt: "Девушка в светлой шапке и очках на фоне гор Манжерока" },
  { src: "/images/gallery-cups-800.webp", srcSet: "/images/gallery-cups-480.webp 480w, /images/gallery-cups-800.webp 800w, /images/gallery-cups-1200.webp 1200w", alt: "Стаканчики с рисунками БА" },
  { src: "/images/hero-mobile-480.webp", srcSet: "/images/hero-mobile-480.webp 480w, /images/hero-mobile-768.webp 768w", alt: "Футболка БА с иллюстрациями в ресторане" },
  { src: "/images/story-rice-320.webp", srcSet: "/images/story-rice-240.webp 240w, /images/story-rice-320.webp 320w, /images/story-rice-560.webp 560w, /images/story-rice-800.webp 800w", alt: "Котлета на гриле с рисом в миске на снегу" },
  { src: "/images/cutlets-full-384.webp", srcSet: "/images/cutlets-full-384.webp 384w, /images/cutlets-full-640.webp 640w, /images/cutlets-full-960.webp 960w", alt: "Три котлетки на белой тарелке", cutout: true },
  { src: "/images/salmon-384.webp", srcSet: "/images/salmon-384.webp 384w, /images/salmon-640.webp 640w, /images/salmon-960.webp 960w", alt: "Филе лосося терияки на белой тарелке", cutout: true },
  { src: "/images/gallery-dj-800.webp", srcSet: "/images/gallery-dj-480.webp 480w, /images/gallery-dj-800.webp 800w, /images/gallery-dj-1200.webp 1200w", alt: "Диджейский пульт среди снежных гор" },
  { src: "/images/winter-mobile-480.webp", srcSet: "/images/winter-mobile-480.webp 480w, /images/winter-mobile-768.webp 768w", alt: "Девушка в шапке БА на фоне снежных гор" },
  { src: "/images/hat-400.webp", srcSet: "/images/hat-240.webp 240w, /images/hat-400.webp 400w", alt: "Светлая шапка-капор от Ба", cutout: true },
  { src: "/images/mittens-400.webp", srcSet: "/images/mittens-240.webp 240w, /images/mittens-400.webp 400w", alt: "Тёмные варежки от Ба на шнурке", cutout: true },
  { src: "/images/warmer-400.webp", srcSet: "/images/warmer-240.webp 240w, /images/warmer-400.webp 400w", alt: "Грелка в светлом вязаном чехле", cutout: true },
];

const edge = 2;
const count = photos.length;
/** Три копии ленты: [копия][настоящие][копия]. Листаем по настоящим, копии дают «запас» с обеих сторон. */
const copies = [0, 1, 2] as const;

export function Gallery() {
  const track = useRef<HTMLDivElement>(null);
  const pending = useRef<number | undefined>(undefined);
  const lastVisible = useRef(0);
  /** Перетаскивание мышью: откуда начали (курсор и прокрутка) и сдвинули ли уже ряд. */
  const drag = useRef<{ id: number; x: number; left: number; moved: boolean } | undefined>(undefined);
  /** После отпускания ряд доезжает до карточки без примагничивания — вернём его, когда остановится. */
  const snapOff = useRef(false);
  const [status, setStatus] = useState("");
  const [viewer, setViewer] = useState({ open: false, index: 0 });
  /** Только что тянули мышью — клик после этого не открывает фото. */
  const dragged = useRef(false);

  const stride = () => {
    const items = track.current?.children;
    if (!items || items.length < 2) return 0;
    return items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left;
  };

  const jump = (left: number) => track.current?.scrollTo({ left, behavior: "instant" });

  /**
   * Если позиция ушла в копию — мгновенно переносим на ту же карточку в настоящем наборе.
   * Картинка в кадре при этом та же самая, поэтому перескок не виден. Возвращает новую позицию.
   */
  const wrap = (position: number) => {
    const s = stride();
    if (!s) return position;
    const index = Math.round(position / s);
    if (index >= count && index < 2 * count) return position;
    const shift = (index < count ? count : -count) * s;
    jump(track.current!.scrollLeft + shift);
    return position + shift;
  };

  const scrollPhotos = (step: number) => {
    const el = track.current;
    const s = stride();
    if (!el || !s) return;
    const position = wrap(pending.current ?? el.scrollLeft);
    const next = step > 0 ? Math.floor((position + edge) / s) + 1 : Math.ceil((position - edge) / s) - 1;
    pending.current = next * s;
    el.scrollTo({ left: pending.current });
  };

  const restoreSnap = () => {
    const el = track.current;
    if (!el || !snapOff.current) return;
    snapOff.current = false;
    el.style.scrollSnapType = "";
  };

  const settle = () => {
    const el = track.current;
    if (!el || drag.current) return;
    if (pending.current !== undefined && Math.abs(el.scrollLeft - pending.current) > edge) return;
    pending.current = undefined;
    const position = wrap(el.scrollLeft);
    restoreSnap();
    const s = stride();
    if (!s) return;
    const visible = Math.round(position / s) % count;
    if (visible === lastVisible.current) return;
    lastVisible.current = visible;
    setStatus(`Фото ${visible + 1} из ${count}`);
  };

  // Встаём на начало настоящего набора до первой отрисовки; при смене ширины — на ту же карточку.
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const place = () => {
      pending.current = undefined;
      jump((count + lastVisible.current) * stride());
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el: HTMLElement | null = track.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, 160);
    };
    const supportsScrollEnd = "onscrollend" in window;
    if (supportsScrollEnd) el.addEventListener("scrollend", settle);
    else el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      if (supportsScrollEnd) el.removeEventListener("scrollend", settle);
      else el.removeEventListener("scroll", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- обработчики читают только ref'ы
  }, []);

  const native = () => { pending.current = undefined; };

  // Мышью ряд можно тянуть; на тач-экранах работает родная прокрутка пальцем.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    native();
    dragged.current = false;
    const el = track.current;
    if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
    // Останавливаем доезд, если он ещё идёт, и тянем от текущего места.
    jump(el.scrollLeft);
    drag.current = { id: e.pointerId, x: e.clientX, left: el.scrollLeft, moved: false };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = track.current;
    const d = drag.current;
    if (!el || !d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 4) return; // простой клик — не перетаскивание
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
      el.style.scrollSnapType = "none"; // иначе примагничивание дёргает ряд под курсором
      el.style.scrollBehavior = "auto";
      snapOff.current = true;
    }
    // Утянули в копию — переносим точку отсчёта на набор назад/вперёд, круг не кончается.
    const s = stride();
    let left = d.left - dx;
    if (s) {
      const index = Math.round(left / s);
      if (index < count || index >= 2 * count) {
        const shift = (index < count ? count : -count) * s;
        d.left += shift;
        left += shift;
      }
    }
    el.scrollLeft = left;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = track.current;
    const d = drag.current;
    if (!el || !d || d.id !== e.pointerId) return;
    drag.current = undefined;
    if (!d.moved) return;
    dragged.current = true;
    el.classList.remove("is-dragging");
    el.style.scrollBehavior = "";
    const s = stride();
    if (!s) return restoreSnap();
    // Доезжаем до карточки в сторону движения, если сдвинули хотя бы на 15% карточки; иначе — назад.
    const position = el.scrollLeft / s;
    const towardsNext = e.clientX < d.x;
    const target = (towardsNext ? Math.ceil(position - 0.15) : Math.floor(position + 0.15)) * s;
    if (Math.abs(target - el.scrollLeft) <= edge) {
      restoreSnap();
      settle();
      return;
    }
    pending.current = target;
    el.scrollTo({ left: target });
  };

  return (
    <section className="gallery screen" aria-labelledby="gallery-title" aria-roledescription="карусель">
      <h2 id="gallery-title" className="home-heading">Галерея</h2>
      <div className="gallery-carousel">
        <div className="gallery-controls">
          <button className="carousel-button prev" type="button" aria-controls="gallery-photos" aria-label="Предыдущая фотография" onClick={() => scrollPhotos(-1)}>
            <img src="/images/arrow-prev.svg" alt="" width={483} height={483} />
          </button>
          <button className="carousel-button next" type="button" aria-controls="gallery-photos" aria-label="Следующая фотография" onClick={() => scrollPhotos(1)}>
            <img src="/images/arrow-next.svg" alt="" width={483} height={483} />
          </button>
        </div>
        <div
          className="gallery-photos"
          id="gallery-photos"
          ref={track}
          role="group"
          aria-label="Фотографии ресторана"
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={native}
          onKeyDown={native}
        >
          {copies.map((copy) =>
            photos.map((photo, i) => {
              const real = copy === 1;
              return (
                <div
                  key={`${copy}-${photo.src}`}
                  className={`gallery-photo${photo.cutout ? " is-cutout" : ""}`}
                  // копии — только для визуального круга, скринридеру и клавиатуре их не показываем
                  {...(real
                    ? { role: "group", "aria-roledescription": "слайд", "aria-label": `${i + 1} из ${count}` }
                    : { "aria-hidden": true })}
                >
                  <button
                    type="button"
                    className="gallery-open"
                    aria-haspopup="dialog"
                    aria-label={`Открыть крупно: ${photo.alt}`}
                    tabIndex={real ? undefined : -1}
                    onClick={() => { if (!dragged.current) setViewer({ open: true, index: i }); }}
                  >
                  <img
                    src={photo.src}
                    srcSet={photo.srcSet}
                    sizes="(max-width: 700px) calc(88vw - 78px), (max-width: 900px) 44vw, (max-width: 1360px) 30vw, 410px"
                    width={400}
                    height={500}
                    alt={real ? photo.alt : ""}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                  </button>
                </div>
              );
            }),
          )}
        </div>
      </div>
      <p className="visually-hidden" role="status" aria-atomic="true">{status}</p>
      <GalleryLightbox
        photos={photos}
        open={viewer.open}
        index={viewer.index}
        onIndex={(index) => setViewer({ open: true, index })}
        onClose={() => setViewer((v) => ({ ...v, open: false }))}
      />
    </section>
  );
}
