"use client";
/* eslint-disable @next/next/no-img-element -- фото уже нарезаны под srcset, как в галерее */

import { useRef, type ReactNode } from "react";
import { HandDialog } from "@/components/HandDialog";

export type LightboxPhoto = { srcSet: string; src: string; alt: string };

type Props = {
  photos: LightboxPhoto[];
  open: boolean;
  /** Показанное фото. Остаётся и после закрытия — чтобы окно доиграло анимацию закрытия с картинкой. */
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
  /** Дополнительный класс окна — для своей раскладки (мерч). */
  className?: string;
  /** Подпись под фото на том же листе. */
  caption?: ReactNode;
};

/**
 * Просмотр фото крупно — в том же фирменном окне, что и событие (HandDialog): фото на листе
 * с контуром от руки, пелена с зерном. Листается по кругу стрелками у краёв листа, клавишами ←/→ и свайпом.
 */
export function GalleryLightbox({ photos, open, index, onIndex, onClose, className = "", caption }: Props) {
  const swipe = useRef<{ id: number; x: number; y: number } | undefined>(undefined);
  const count = photos.length;
  const photo = photos[index];
  const go = (step: number) => onIndex((index + step + count) % count);

  return (
    <HandDialog
      open={open}
      label="Просмотр фото"
      className={`lightbox ${className}`}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      }}
      aside={
        <>
          <p className="lightbox-counter" aria-live="polite">
            {index + 1}&thinsp;/&thinsp;{count}
          </p>
          <button className="carousel-button prev" type="button" aria-label="Предыдущая фотография" onClick={() => go(-1)}>
            <img src="/images/arrow-prev.svg" alt="" width={483} height={483} />
          </button>
          <button className="carousel-button next" type="button" aria-label="Следующая фотография" onClick={() => go(1)}>
            <img src="/images/arrow-next.svg" alt="" width={483} height={483} />
          </button>
        </>
      }
    >
      <figure
        className="lightbox-figure"
        onPointerDown={(e) => { if (e.pointerType !== "mouse") swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = undefined;
          if (!s || s.id !== e.pointerId) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => { swipe.current = undefined; }}
      >
        {/* новый key — новое фото плавно проявляется */}
        <img
          key={photo.src}
          className="lightbox-photo"
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="min(88vw, 880px)"
          alt={photo.alt}
          draggable={false}
        />
        {caption && <figcaption className="lightbox-caption">{caption}</figcaption>}
      </figure>
    </HandDialog>
  );
}
