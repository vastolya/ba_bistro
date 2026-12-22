"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { submitLead, type LeadKind, type LeadState } from "@/app/actions/lead";
import { reachGoal } from "@/lib/metrika";

const initial: LeadState = { status: "idle" };

const field =
  "mt-1 w-full rounded-2xl border border-mist bg-paper px-4 py-3 text-body outline-none transition-colors focus:border-ink aria-[invalid=true]:border-red-700";

export function LeadForm({ kind, submitLabel }: { kind: LeadKind; submitLabel: string }) {
  const [state, action, pending] = useActionState(submitLead, initial);

  useEffect(() => {
    if (state.status === "ok") reachGoal(kind === "franchise" ? "franchise_lead" : "partner_lead");
  }, [state, kind]);

  if (state.status === "ok") {
    return (
      <div role="status" className="rounded-3xl bg-cream p-8 text-center">
        <p className="title-section">Спасибо!</p>
        <p className="mt-2">{state.message}</p>
      </div>
    );
  }

  const err = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="grid gap-4 rounded-3xl bg-cream-3 p-6 md:p-8">
      <input type="hidden" name="kind" value={kind} />
      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Сайт <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="text-small font-medium">
        Имя
        <input name="name" required autoComplete="name" className={field} aria-invalid={!!err.name} aria-describedby={err.name ? "name-error" : undefined} />
        {err.name && <span id="name-error" className="mt-1 block text-caption text-red-700">{err.name}</span>}
      </label>
      <label className="text-small font-medium">
        Телефон
        <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="+7" className={field} aria-invalid={!!err.phone} aria-describedby={err.phone ? "phone-error" : undefined} />
        {err.phone && <span id="phone-error" className="mt-1 block text-caption text-red-700">{err.phone}</span>}
      </label>
      {kind === "franchise" ? (
        <label className="text-small font-medium">
          Город, где хотите открыть БА
          <input name="city" autoComplete="address-level2" className={field} />
        </label>
      ) : (
        <label className="text-small font-medium">
          Компания
          <input name="company" autoComplete="organization" className={field} />
        </label>
      )}
      <label className="text-small font-medium">
        Комментарий
        <textarea name="comment" rows={3} className={field} />
      </label>

      <label className="flex items-start gap-3 text-small">
        <input type="checkbox" name="consent" required className="mt-1 size-4 accent-ink" aria-invalid={!!err.consent} />
        <span>
          Соглашаюсь на{" "}
          <Link href="/soglasie" className="underline underline-offset-4" target="_blank">
            обработку персональных данных
          </Link>{" "}
          в соответствии с{" "}
          <Link href="/politika" className="underline underline-offset-4" target="_blank">
            политикой
          </Link>
          {err.consent && <span className="mt-1 block text-caption text-red-700">{err.consent}</span>}
        </span>
      </label>

      {state.message && (
        <p role="alert" className="text-small text-red-700">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="pill-button pill-button-dark mt-2 justify-self-start"
      >
        {pending ? "Отправляем…" : submitLabel}
      </button>
    </form>
  );
}
