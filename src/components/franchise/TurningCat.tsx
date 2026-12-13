import { Illustration } from "../Illustration";

/*
 * Поворот в две фазы, всего ≈0,24 с:
 *  1) спина «схлопывается» по горизонтали (scale-x → 0, кривая с разгоном);
 *  2) с нахлёстом 80 мс раскрывается кот анфас (scale-x → 1, с лёгкой пружинкой).
 * При уходе мыши — то же в обратную сторону, с зеркальными кривыми.
 * Классы записаны целиком (не собраны из кусков), иначе Tailwind их не найдёт.
 */
const back =
  "w-full transition-transform delay-[80ms] duration-[130ms] ease-[cubic-bezier(.25,1,.5,1)] " +
  "group-hover:scale-x-0 group-hover:delay-0 group-hover:duration-[110ms] group-hover:ease-[cubic-bezier(.5,0,.75,0)]";

const front =
  "absolute bottom-0 left-1/2 w-[107%] max-w-none -translate-x-1/2 scale-x-0 " +
  "transition-transform duration-[110ms] ease-[cubic-bezier(.5,0,.75,0)] " +
  "group-hover:scale-x-100 group-hover:delay-[80ms] group-hover:duration-[160ms] group-hover:ease-[cubic-bezier(.34,1.45,.64,1)]";

/** Кот в углу обложки: сидит спиной, при наведении мыши поворачивается к камере. Только для мыши (на телефоне скрыт). */
export function TurningCat({ className = "" }: { className?: string }) {
  return (
    <div className={`group hidden w-16 md:block lg:w-20 ${className}`} aria-hidden="true">
      <Illustration name="cat-back" priority className={back} />
      <Illustration name="cat-front" priority className={front} />
    </div>
  );
}
