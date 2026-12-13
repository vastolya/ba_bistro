"use client";
/* eslint-disable @next/next/no-img-element -- фото уже нарезаны под srcset, как в прототипе */

import { useEffect, useRef, useState } from "react";

type Photo = { srcSet: string; src: string; alt: string; cutout?: boolean };

const photos: Photo[] = [
  { src: "/images/gallery-dj-800.webp", srcSet: "/images/gallery-dj-480.webp 480w, /images/gallery-dj-800.webp 800w, /images/gallery-dj-1200.webp 1200w", alt: "Диджейский пульт среди снежных гор" },
  { src: "/images/gallery-cups-800.webp", srcSet: "/images/gallery-cups-480.webp 480w, /images/gallery-cups-800.webp 800w, /images/gallery-cups-1200.webp 1200w", alt: "Стаканчики с рисунками БА" },
  { src: "/images/hero-mobile-480.webp", srcSet: "/images/hero-mobile-480.webp 480w, /images/hero-mobile-768.webp 768w", alt: "Футболка БА с иллюстрациями в ресторане" },
  { src: "/images/story-kitchen-320.webp", srcSet: "/images/story-kitchen-240.webp 240w, /images/story-kitchen-320.webp 320w, /images/story-kitchen-560.webp 560w", alt: "Семейная кухня ресторана БА" },
  { src: "/images/story-portrait-320.webp", srcSet: "/images/story-portrait-240.webp 240w, /images/story-portrait-320.webp 320w, /images/story-portrait-560.webp 560w, /images/story-portrait-800.webp 800w", alt: "Девушка в светлой шапке и очках на фоне гор Манжерока" },
  { src: "/images/story-rice-320.webp", srcSet: "/images/story-rice-240.webp 240w, /images/story-rice-320.webp 320w, /images/story-rice-560.webp 560w, /images/story-rice-800.webp 800w", alt: "Котлета на гриле с рисом в миске на снегу" },
  { src: "/images/cutlets-full-384.webp", srcSet: "/images/cutlets-full-384.webp 384w, /images/cutlets-full-640.webp 640w, /images/cutlets-full-960.webp 960w", alt: "Три котлетки на белой тарелке", cutout: true },
  { src: "/images/salmon-384.webp", srcSet: "/images/salmon-384.webp 384w, /images/salmon-640.webp 640w, /images/salmon-960.webp 960w", alt: "Филе лосося терияки на белой тарелке", cutout: true },
  { src: "/images/winter-mobile-480.webp", srcSet: "/images/winter-mobile-480.webp 480w, /images/winter-mobile-768.webp 768w", alt: "Девушка в шапке БА на фоне снежных гор" },
  { src: "/images/hat-400.webp", srcSet: "/images/hat-240.webp 240w, /images/hat-400.webp 400w", alt: "Светлая шапка-капор от Ба", cutout: true },
  { src: "/images/mittens-400.webp", srcSet: "/images/mittens-240.webp 240w, /images/mittens-400.webp 400w", alt: "Тёмные варежки от Ба на шнурке", cutout: true },
  { src: "/images/warmer-400.webp", srcSet: "/images/warmer-240.webp 240w, /images/warmer-400.webp 400w", alt: "Грелка в светлом вязаном чехле", cutout: true },
];

const edge = 2;

export function Gallery() {
  const track = useRef<HTMLDivElement>(null);
  const pending = useRef<number | undefined>(undefined);
  const lastVisible = useRef(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [status, setStatus] = useState("");

  const stride = () => {
    const items = track.current?.children;
    if (!items || items.length < 2) return 0;
    return items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left;
  };

  const updateArrows = (position?: number) => {
    const el = track.current;
    if (!el) return;
    const pos = position ?? el.scrollLeft;
    setAtStart(pos <= edge);
    setAtEnd(pos >= el.scrollWidth - el.clientWidth - edge);
  };

  const scrollPhotos = (step: number) => {
    const el = track.current;
    if (!el) return;
    const position = pending.current ?? el.scrollLeft;
    const s = stride();
    const max = el.scrollWidth - el.clientWidth;
    if (!s || (step < 0 ? position <= edge : position >= max - edge)) return;
    const next = step > 0 ? Math.floor((position + edge) / s) + 1 : Math.ceil((position - edge) / s) - 1;
    pending.current = Math.max(0, Math.min(max, next * s));
    updateArrows(pending.current);
    el.scrollTo({ left: pending.current });
  };

  const settle = () => {
    const el = track.current;
    if (!el) return;
    const position = el.scrollLeft;
    if (pending.current !== undefined && Math.abs(position - pending.current) > edge) return;
    pending.current = undefined;
    updateArrows(position);
    const s = stride();
    if (!s) return;
    const visible = Math.min(photos.length - 1, Math.round(position / s));
    if (visible === lastVisible.current) return;
    lastVisible.current = visible;
    setStatus(`Фото ${visible + 1} из ${photos.length}`);
  };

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
    const observer = new ResizeObserver(() => {
      pending.current = undefined;
      updateArrows();
    });
    observer.observe(el);
    return () => {
      clearTimeout(timer);
      if (supportsScrollEnd) el.removeEventListener("scrollend", settle);
      else el.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- обработчики читают только ref'ы
  }, []);

  const native = () => { pending.current = undefined; };

  return (
    <section className="gallery screen" aria-labelledby="gallery-title" aria-roledescription="карусель">
      <h2 id="gallery-title" className="home-heading">Галерея</h2>
      <div className="gallery-carousel">
        <div className="gallery-controls">
          <button className="carousel-button prev" type="button" aria-controls="gallery-photos" aria-label="Предыдущая фотография" aria-disabled={atStart} onClick={() => scrollPhotos(-1)}>
            <img src="/images/arrow-prev.svg" alt="" width={483} height={483} />
          </button>
          <button className="carousel-button next" type="button" aria-controls="gallery-photos" aria-label="Следующая фотография" aria-disabled={atEnd} onClick={() => scrollPhotos(1)}>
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
          onPointerDown={native}
          onWheel={native}
          onKeyDown={native}
        >
          {photos.map((photo, i) => (
            <div key={photo.src} className={`gallery-photo${photo.cutout ? " is-cutout" : ""}`} role="group" aria-roledescription="слайд" aria-label={`${i + 1} из ${photos.length}`}>
              <img
                src={photo.src}
                srcSet={photo.srcSet}
                sizes="(max-width: 700px) calc(88vw - 78px), (max-width: 900px) 44vw, (max-width: 1360px) 30vw, 410px"
                width={400}
                height={500}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>
      <p className="visually-hidden" role="status" aria-atomic="true">{status}</p>
    </section>
  );
}
