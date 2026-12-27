"use client";

import { useEffect, useRef, useSyncExternalStore, type KeyboardEventHandler, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { HandFrame } from "./HandFrame";

const subscribe = () => () => {};

type Props = {
  /** Открыто ли окно. Закрытие с анимацией: окно доигрывает её и только потом скрывается (CSS). */
  open: boolean;
  /** Закрыли (Esc, клик мимо листа, крестик) — родитель решает, что дальше: сбросить состояние, шаг назад в истории. */
  onClose: () => void;
  /** Подпись окна для скринридера. */
  label: string;
  /** Класс на сам <dialog> — для раскладки содержимого конкретного окна (event-modal, lightbox). */
  className?: string;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
  /** Содержимое листа: обрезается по нарисованному контуру. */
  children: ReactNode;
  /** Что стоит рядом с листом, а не на нём (стрелки, счётчик) — позиционируется от рамки. */
  aside?: ReactNode;
};

/**
 * Окно в фирменном оформлении: белая пелена с «кипящим» зерном старой плёнки, по центру — лист
 * с контуром от руки и тенью, в углу — крестик из двух штрихов, пружинисто проворачивается на ховере.
 * Нативный <dialog> порталом в <body>: фокус внутри, Esc закрывает, страница сзади не прокручивается.
 * Оформление — .hand-dialog в globals.css; раскладку содержимого задаёт className конкретного окна.
 */
export function HandDialog({ open, onClose, label, className = "", onKeyDown, children, aside }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Окно закрыто не гостем, а потому что страницу скрыли (см. очистку эффекта) — onClose не зовём.
  const hidden = useRef(false);
  // Портал — только в браузере: на сервере и при гидратации document ещё нет.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    hidden.current = false;
    if (open && !el.open) {
      el.showModal();
      // Фокус — на сам лист, а не на крестик: иначе браузер сразу рисует вокруг него рамку фокуса.
      el.querySelector<HTMLElement>(".hand-dialog-card")?.focus();
    }
    if (!open && el.open) el.close();
    // Ушли по ссылке из окна: Next прячет прошлую страницу, не размонтируя. Без close() модальный <dialog>
    // остался бы открытым невидимкой и блокировал прокрутку и клики на новой странице.
    return () => {
      if (!el.open) return;
      hidden.current = true;
      el.close();
    };
  }, [open, mounted]);

  const close = () => dialog.current?.close();
  // Событие close приходит с задержкой: окно к этому моменту могли скрыть или открыть снова.
  const handleClose = () => {
    if (!hidden.current && !dialog.current?.open) onClose();
  };

  if (!mounted) return null;

  return createPortal(
    <dialog ref={dialog} className={`hand-dialog ${className}`} aria-label={label} onClose={handleClose} onKeyDown={onKeyDown}>
      {/* клик по полю вокруг листа закрывает окно */}
      <div className="hand-dialog-stage" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        {/* frame — контур от руки и тень; card внутри скруглена по форме контура; крестик — поверх всего */}
        <div className="hand-dialog-frame">
          <div className="hand-dialog-card" tabIndex={-1}>
            {children}
          </div>
          <HandFrame />
          {aside}
          <button className="hand-dialog-close" type="button" aria-label="Закрыть" onClick={close}>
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
