"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { submitJob, type JobState } from "@/app/actions/job";
import { jobRoles, jobSchedules } from "@/content/jobs";
import { reachGoal } from "@/lib/metrika";

const initial: JobState = { status: "idle" };

// Те же поля, что в LeadForm (франшиза, партнёры): анкеты на сайте выглядят одинаково.
const field =
  "mt-1 w-full rounded-2xl border border-mist bg-paper px-4 py-3 text-body outline-none transition-colors focus:border-ink aria-[invalid=true]:border-red-700";
// Выбор одного варианта — «таблетками»: радиокнопка внутри, подпись — сама таблетка.
const pill =
  "cursor-pointer rounded-full border border-mist bg-paper px-4 py-2 text-small transition-colors hover:border-ink has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink";
const errorText = "mt-1 block text-caption text-red-700";

export function JobForm() {
  const [state, action, pending] = useActionState(submitJob, initial);
  const v = state.values ?? {};
  const [role, setRole] = useState(v.role ?? "");

  useEffect(() => {
    if (state.status === "ok") reachGoal("job_application");
  }, [state]);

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
    // key: после ответа сервера форма пересоздаётся с введёнными значениями (defaultValue)
    <form key={JSON.stringify(v)} action={action} noValidate className="grid gap-5 rounded-3xl bg-cream-3 p-6 md:p-8">
      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Сайт <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset aria-invalid={!!err.role} aria-describedby={err.role ? "role-error" : undefined}>
        <legend className="text-small font-medium">Кем хотите работать</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {jobRoles.map((r) => (
            <label key={r} className={pill}>
              <input
                type="radio"
                name="role"
                value={r}
                defaultChecked={v.role === r}
                onChange={() => setRole(r)}
                className="sr-only"
              />
              {r}
            </label>
          ))}
        </div>
        {err.role && <span id="role-error" className={errorText}>{err.role}</span>}
        {role === "Другое" && (
          <label className="mt-3 block text-small font-medium">
            Какая должность?
            <input name="roleOther" defaultValue={v.roleOther} className={field} />
          </label>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-small font-medium">Формат</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {jobSchedules.map((s) => (
            <label key={s} className={pill}>
              <input type="radio" name="schedule" value={s} defaultChecked={v.schedule === s} className="sr-only" />
              {s}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-small font-medium">
          Имя
          <input name="name" required autoComplete="name" defaultValue={v.name} className={field} aria-invalid={!!err.name} aria-describedby={err.name ? "name-error" : undefined} />
          {err.name && <span id="name-error" className={errorText}>{err.name}</span>}
        </label>
        <label className="text-small font-medium">
          Телефон
          <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="+7" defaultValue={v.phone} className={field} aria-invalid={!!err.phone} aria-describedby={err.phone ? "phone-error" : undefined} />
          {err.phone && <span id="phone-error" className={errorText}>{err.phone}</span>}
        </label>
      </div>

      <label className="text-small font-medium">
        Опыт и пара слов о себе
        <textarea
          name="experience"
          rows={4}
          defaultValue={v.experience}
          placeholder="Где работали, сколько, что умеете. Если опыта нет — тоже пишите, научим."
          className={field}
        />
      </label>

      <label className="text-small font-medium">
        Ссылка на резюме <span className="font-normal text-muted">— если есть, например hh.ru</span>
        <input name="resume" type="url" inputMode="url" defaultValue={v.resume} placeholder="https://" className={field} />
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
          {err.consent && <span className={errorText}>{err.consent}</span>}
        </span>
      </label>

      {state.message && (
        <p role="alert" className="text-small text-red-700">{state.message}</p>
      )}

      <button type="submit" disabled={pending} className="hand-button mt-2 justify-self-start">
        {pending ? "Отправляем…" : "Отправить анкету"}
      </button>
    </form>
  );
}
