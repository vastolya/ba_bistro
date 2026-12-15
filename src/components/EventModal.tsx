"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

const subscribe = () => () => {};

type Props = {
  /** Заголовок окна для скринридера (название события). */
  label: string;
  children: ReactNode;
};

/**
 * Модалка события поверх текущей страницы (главной или афиши). Рендерится порталом в <body>,
 * внутри — нативный <dialog>: фокус внутри, Esc закрывает, страница сзади не прокручивается.
 * Адрес при этом — /sobytiya/[slug] (перехват маршрута в app/@modal), поэтому ссылкой можно поделиться,
 * а при обновлении откроется полноценная страница события. Закрытие — шаг назад в истории.
 */
export function EventModal({ label, children }: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  // Портал — только в браузере: на сервере и при гидратации document ещё нет.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) {
      el.showModal();
      // Фокус — на саму карточку, а не на крестик: иначе браузер сразу рисует вокруг него рамку фокуса.
      // Tab дальше ведёт к крестику и ссылкам, Esc закрывает.
      el.querySelector<HTMLElement>(".event-modal-card")?.focus();
    }
  }, [mounted]);

  const close = () => dialog.current?.close();
  // Дать окну доиграть анимацию закрытия, потом вернуть адрес (и слот @modal) на шаг назад.
  const onClose = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => router.back(), reduced ? 0 : 280);
  };

  if (!mounted) return null;

  return createPortal(
    <dialog ref={dialog} className="event-modal" aria-label={label} onClose={onClose}>
      {/* клик по полю вокруг карточки закрывает окно */}
      <div className="event-modal-stage" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        {/* frame — рамка от руки и тень; card внутри обрезана по форме рамки (mask), крестик — в углу поверх всего */}
        <div className="event-modal-frame">
          <div className="event-modal-card" tabIndex={-1}>
            {children}
          </div>
          <button className="event-modal-close" type="button" aria-label="Закрыть" onClick={close}>
            {/* два штриха от руки внахлёст */}
            <svg viewBox="0 0 48 48" aria-hidden>
              <path d="M10.5 10.5c4.5 5 10 11.5 15 17.5 3.5 4 7.5 8.5 11.5 11.5" />
              <path d="M37.5 8.5c-3.5 5-8.5 11-13.5 17-4 5-8.5 10-13 14.5" />
            </svg>
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
