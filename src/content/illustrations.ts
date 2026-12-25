/**
 * Иллюстрации из брендбука («04 Иллюстрации»), лежат в public/illustrations.
 * Размеры — собственные размеры файла: браузер резервирует место до загрузки (без сдвига вёрстки).
 * Лёгкие рисунки — SVG; самые тяжёлые (в исходнике до 9,6 МБ) — прозрачные WebP без потерь (из PNG того же брендбука).
 *
 * Новую иллюстрацию: положить файл в public/illustrations и добавить строку сюда —
 * дальше она доступна как <Illustration name="…" />.
 */
export const illustrations = {
  "cat-back": { src: "/illustrations/cat-back.svg", width: 77, height: 92 },
  "cat-front": { src: "/illustrations/cat-front.svg", width: 82, height: 102 },
  "cat-with-plate": { src: "/illustrations/cat-with-plate.webp", width: 948, height: 688 },
  "cats-steam": { src: "/illustrations/cats-steam.webp", width: 560, height: 1060 },
  "character-chef": { src: "/illustrations/character-chef.svg", width: 89, height: 112 },
  "character-on-chair": { src: "/illustrations/character-on-chair.webp", width: 480, height: 654 },
  "connector-curve": { src: "/illustrations/connector-curve.svg", width: 74, height: 151 },
  "frame-oval": { src: "/illustrations/frame-oval.svg", width: 229, height: 326 },
  "frame-speech": { src: "/illustrations/frame-speech.svg", width: 414, height: 359 },
  "grandma-moving": { src: "/illustrations/grandma-moving.svg", width: 142, height: 103 },
  "grandma-with-plate": { src: "/illustrations/grandma-with-plate.svg", width: 105, height: 151 },
  "plate-and-cutlery": { src: "/illustrations/plate-and-cutlery.svg", width: 156, height: 123 },
  "plate-stack": { src: "/illustrations/plate-stack.svg", width: 100, height: 66 },
  "sleeping-grandma": { src: "/illustrations/sleeping-grandma.svg", width: 125, height: 135 },
  "two-characters-with-plate": { src: "/illustrations/two-characters-with-plate.svg", width: 222, height: 148 },
  "walking-grandma": { src: "/illustrations/walking-grandma.svg", width: 84, height: 120 },
} as const satisfies Record<string, { src: string; width: number; height: number }>;

export type IllustrationName = keyof typeof illustrations;
