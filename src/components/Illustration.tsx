/* eslint-disable @next/next/no-img-element -- векторные иллюстрации и прозрачные WebP: оптимизатор Next.js им не нужен */
import { illustrations, type IllustrationName } from "@/content/illustrations";

type Props = {
  name: IllustrationName;
  className?: string;
  /** Мягко «въехать» при прокрутке. Не включать на первом экране страницы. */
  reveal?: boolean;
  /** Картинка на первом экране: грузить сразу, без lazy. */
  priority?: boolean;
  /** Растянуть на весь родитель (рамка-подложка под текстом). Родитель — relative. */
  fill?: boolean;
};

/**
 * Декоративная иллюстрация из брендбука (alt пустой: рисунок не несёт смысла для скринридера).
 * Обычно высота — auto от ширины, а ширину задаёт className; с fill — растягивается на родителя.
 */
export function Illustration({ name, className = "", reveal = false, priority = false, fill = false }: Props) {
  const { src, width, height } = illustrations[name];
  return (
    <img
      src={src}
      alt=""
      width={width}
      height={height}
      loading={priority ? undefined : "lazy"}
      decoding="async"
      className={`${fill ? "absolute inset-0 h-full w-full" : "h-auto"} ${reveal ? "reveal-on-scroll" : ""} ${className}`}
    />
  );
}
