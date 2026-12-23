"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import "./hand-form.css";

/**
 * Общее у форм от руки (анкета на работу, запрос партнёра): линия под полем, маска телефона, скрытое поле от ботов,
 * квадрат согласия и поведение ошибок — первая ошибка получает фокус, исправленное поле гасит свою ошибку сразу.
 * Вид — hand-form.css.
 */

/** Линии под полями (viewBox 0 0 100 12): длинные и спокойные, у каждого поля своя. */
const LINES = [
  "M.5 6.5C18 5 36 7.6 54 6.2S86 5.2 99.5 6.8",
  "M.5 5.4C22 7.4 41 5 62 6.4S90 7.2 99.5 5.2",
  "M.5 7C14 5.6 33 5.4 50 6.6S82 7.4 99.5 5.8",
];

export function HandLine({ variant }: { variant: number }) {
  const d = LINES[variant % LINES.length];
  return (
    <svg aria-hidden viewBox="0 0 100 12" preserveAspectRatio="none" className="form-line">
      <path d={d} />
      <path d={d} pathLength={1} />
    </svg>
  );
}

/** 89991234567 → +7 (999) 123-45-67. Номера других стран (+375…, +996…) не трогаем. */
function formatPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (!digits || (value.trim().startsWith("+") && !digits.startsWith("7"))) return value;
  if (/^[78]/.test(digits)) digits = digits.slice(1);
  else if (!digits.startsWith("9")) return value;
  if (digits.length > 10) return value;
  let out = "+7";
  if (digits) out += ` (${digits.slice(0, 3)}`;
  if (digits.length > 3) out += `) ${digits.slice(3, 6)}`;
  if (digits.length > 6) out += `-${digits.slice(6, 8)}`;
  if (digits.length > 8) out += `-${digits.slice(8)}`;
  return out;
}

/** onChange поля телефона. При стирании и правке в середине номера не вмешиваемся — иначе прыгает курсор. */
export const onPhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
  const input = e.currentTarget;
  const erasing = (e.nativeEvent as InputEvent).inputType?.startsWith("delete");
  if (!erasing && input.selectionStart === input.value.length) input.value = formatPhone(input.value);
};

/** Honeypot: живой человек скрытое поле «Сайт» не видит и не заполняет (проверка — isBot в lib/leads.ts). */
export const Honeypot = () => (
  <div aria-hidden className="absolute -left-[9999px]">
    <label>
      Сайт <input type="text" name="website" tabIndex={-1} autoComplete="off" />
    </label>
  </div>
);

type FormState<F extends string> = { status: string; fieldErrors?: Partial<Record<F, string>> };

/** Ошибки полей: какие показаны, атрибуты для поля и сама подсказка. */
export function useFieldErrors<F extends string>(state: FormState<F>) {
  // Какие поля начали исправлять после последнего ответа: их ошибки гаснут сразу, не дожидаясь новой отправки.
  const [edited, setEdited] = useState<{ after: FormState<F> | null; fields: string[] }>({ after: null, fields: [] });
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.fieldErrors) return;
    const first = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    first?.focus({ preventScroll: true });
    // nearest: если поле уже на экране, страница не двигается вовсе.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    first?.closest("label")?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, [state]);

  const err: Partial<Record<F, string>> = state.fieldErrors ?? {};
  const onEdit = (e: FormEvent<HTMLFormElement>) => {
    const { name } = e.target as HTMLInputElement;
    if (!err[name as F]) return;
    setEdited((prev) => ({ after: state, fields: prev.after === state ? [...prev.fields, name] : [name] }));
  };
  const shown = (name: F) => !!err[name] && !(edited.after === state && edited.fields.includes(name));
  const invalid = (name: F) => ({
    "aria-invalid": shown(name),
    "aria-describedby": shown(name) ? `${name}-error` : undefined,
  });
  // Подсказка стоит в строке названия поля (absolute) и не двигает форму; исправленная — гаснет, а не пропадает рывком.
  const error = (name: F) =>
    err[name] && <span id={`${name}-error`} className={`form-error ${shown(name) ? "" : "is-fixed"}`}>{err[name]}</span>;

  return { form, err, onEdit, shown, invalid, error };
}

/** Согласие: квадрат и галочка от руки; текст со ссылками — children. */
export function ConsentBox({ invalid, error, children }: { invalid: object; error: ReactNode; children: ReactNode }) {
  return (
    <label className="form-consent">
      <span className="form-check">
        <input type="checkbox" name="consent" required {...invalid} />
        <svg aria-hidden viewBox="0 0 28 28">
          <path d="M5 4.5C11 3.4 18 4 24 4.2c.8 6.4.6 13 .2 19.4-6.4 .8-13 .6-19.6 .2C3.8 17.5 4 11 4.4 4" />
          <path pathLength={1} d="M8 14.5c2 1.8 3.6 3.8 5 6.2C16.5 13 21 6.5 27.5 1.5" />
        </svg>
      </span>
      <span>
        {children}
        {error}
      </span>
    </label>
  );
}
