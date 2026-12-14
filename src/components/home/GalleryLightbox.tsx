"use client";
/* eslint-disable @next/next/no-img-element -- фото уже нарезаны под srcset, как в галерее */

import { useEffect, useRef } from "react";

export type LightboxPhoto = { srcSet: string; src: string; alt: string; cutout?: boolean };

type Props = {
  photos: LightboxPhoto[];
  open: boolean;
  /** Показанное фото. Остаётся и после закрытия — чтобы окно доиграло анимацию закрытия с картинкой. */
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
};

/**
 * Просмотр фото крупно в модальном окне (нативный <dialog>: фокус внутри, Esc закрывает,
 * фокус возвращается на фото в галерее). Фото — карточкой по центру, страница сзади размыта.
 * Листается по кругу стрелками, клавишами ←/→ и свайпом. Открытие и закрытие анимирует CSS.
 */
export function GalleryLightbox({ photos, open, index, onIndex, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ id: number; x: number; y: number } | undefined>(undefined);
  const count = photos.length;
  const photo = photos[index];
  const go = (step: number) => onIndex((index + step + count) % count);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      // фокус — на «Закрыть»: Esc/Enter сразу понятны, а стрелки листают с клавиатуры
      el.querySelector<HTMLElement>(".lightbox-close")?.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label="Просмотр фото"
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      }}
    >
      {/* клик по полю вокруг карточки закрывает окно */}
      <div className="lightbox-stage" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <figure
          className="lightbox-frame"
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
            className={`lightbox-photo${photo.cutout ? " is-cutout" : ""}`}
            src={photo.src}
            srcSet={photo.srcSet}
            sizes="min(88vw, 880px)"
            alt={photo.alt}
            draggable={false}
          />
          <figcaption className="lightbox-counter" aria-live="polite">
            {index + 1}&thinsp;/&thinsp;{count}
          </figcaption>

          <button className="carousel-button prev" type="button" aria-label="Предыдущая фотография" onClick={() => go(-1)}>
            <img src="/images/arrow-prev.svg" alt="" width={483} height={483} />
          </button>
          <button className="carousel-button next" type="button" aria-label="Следующая фотография" onClick={() => go(1)}>
            <img src="/images/arrow-next.svg" alt="" width={483} height={483} />
          </button>
          <button className="lightbox-close" type="button" aria-label="Закрыть" onClick={close}>
            {/* крестик от руки, в стиле стрелок */}
            <svg viewBox="0 0 48 48" aria-hidden>
              <path d="M11 10c7 8 17 17 27 29" />
              <path d="M37 9c-6 7-15 17-26 29" />
            </svg>
          </button>
        </figure>
      </div>
    </dialog>
  );
}
