/** Плашка для контента-заглушки, чтобы демо не приняли за настоящий анонс. */
export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block shrink-0 rounded-full bg-[#ffd84d] px-3 py-1 text-caption font-black uppercase tracking-wide text-ink ${className}`}
    >
      Демо
    </span>
  );
}
