"use client";

/**
 * Скрипт, который выполняется при разборе HTML, до первой отрисовки и гидратации.
 * На клиенте тип меняется на text/plain: React ругается на исполняемый <script> в разметке
 * (рецепт из документации Next.js, preventing-flash-before-hydration).
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
