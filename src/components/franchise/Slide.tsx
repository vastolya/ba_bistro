import type { ReactNode } from "react";

type Props = {
  id?: string;
  /** id заголовка слайда — для aria-labelledby. */
  labelledBy: string;
  /** Первый слайд: высота экрана минус шапка сайта. */
  first?: boolean;
  /** Фон и цвет текста слайда, например "bg-cream-3" или "bg-ink text-paper". */
  className?: string;
  children: ReactNode;
};

/**
 * Слайд страницы-презентации: секция на весь экран, контент по центру.
 * Высоту и прилипание при прокрутке задают классы .slide / .slide-first в franshiza.css.
 */
export function Slide({ id, labelledBy, first = false, className = "", children }: Props) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`slide relative flex flex-col justify-center overflow-hidden px-4 py-16 sm:px-8 md:py-20 ${first ? "slide-first" : ""} ${className}`}
    >
      <div className="mx-auto w-full max-w-[85rem]">{children}</div>
    </section>
  );
}
