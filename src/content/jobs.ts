/** Резюме в анкете на работу (/rabota): что принимаем. Проверяется и в браузере, и на сервере. */
export const resumeExtensions = [".pdf", ".doc", ".docx", ".rtf", ".odt", ".txt", ".jpg", ".jpeg", ".png"];

/** Вместе с запасом на остальные поля должно помещаться в bodySizeLimit (next.config.ts). */
export const RESUME_MAX_MB = 10;

/** Текст ошибки или undefined, если файл подходит. */
export function resumeProblem(file: { name: string; size: number }) {
  const name = file.name.toLowerCase();
  if (!resumeExtensions.some((ext) => name.endsWith(ext))) return "Нужен PDF, Word или фото";
  if (file.size > RESUME_MAX_MB * 1024 * 1024) return `Файл больше ${RESUME_MAX_MB} МБ`;
}
