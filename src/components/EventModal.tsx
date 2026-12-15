"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { HandDialog } from "./HandDialog";

type Props = {
  /** Заголовок окна для скринридера (название события). */
  label: string;
  children: ReactNode;
};

/**
 * Модалка события поверх текущей страницы (главной или афиши) — в фирменном окне HandDialog.
 * Адрес при этом — /sobytiya/[slug] (перехват маршрута в app/@modal), поэтому ссылкой можно поделиться,
 * а при обновлении откроется полноценная страница события. Закрытие — шаг назад в истории.
 */
export function EventModal({ label, children }: Props) {
  const router = useRouter();
  // Дать окну доиграть анимацию закрытия, потом вернуть адрес (и слот @modal) на шаг назад.
  const onClose = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => router.back(), reduced ? 0 : 280);
  };

  return (
    <HandDialog open label={label} className="event-modal" onClose={onClose}>
      {children}
    </HandDialog>
  );
}
