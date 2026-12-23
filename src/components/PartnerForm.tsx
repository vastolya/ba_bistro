"use client";
/* eslint-disable @next/next/no-img-element -- овал от руки — SVG */

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { submitPartner, type PartnerField, type PartnerState } from "@/app/actions/partner";
import { HandDialog } from "./HandDialog";
import { Illustration } from "./Illustration";
import { ConsentBox, HandLine, Honeypot, onPhoneChange, useFieldErrors } from "./handForm";
import { reachGoal } from "@/lib/metrika";

const initial: PartnerState = { status: "idle" };

/**
 * «Заполните форму» на странице «Партнёрам»: кнопка открывает фирменное окно — слева вопрос
 * «Хотите с нами сотрудничать?» и рисунок, справа форма от руки (как анкета на работу). Ответ остаётся в окне.
 */
export function PartnerForm() {
  const [open, setOpen] = useState(false);
  // Новый показ окна после отправки — чистая форма: key пересоздаёт её.
  const [round, setRound] = useState(0);

  return (
    <>
      {/* Главное действие страницы — тёмная кнопка, как в шапке, только крупнее: рукописная ссылка терялась. */}
      <button type="button" className="pill-button pill-button-dark partner-open" onClick={() => setOpen(true)}>
        Заполните форму
      </button>
      <HandDialog open={open} onClose={() => setOpen(false)} label="Хотите с нами сотрудничать?" className="partner-dialog">
        <PartnerSheet key={round} onDone={() => setRound((n) => n + 1)} open={open} />
      </HandDialog>
    </>
  );
}

function PartnerSheet({ onDone, open }: { onDone: () => void; open: boolean }) {
  const [state, action, pending] = useActionState(submitPartner, initial);
  const { form, onEdit, invalid, error } = useFieldErrors<PartnerField>(state);

  useEffect(() => {
    if (state.status === "ok") reachGoal("partner_lead");
  }, [state]);
  // Отправили и закрыли окно — в следующий раз форма пустая.
  useEffect(() => {
    if (!open && state.status === "ok") onDone();
  }, [open, state.status, onDone]);

  // Отправляем сами: после <form action> React очищает поля, и при ошибке пропали бы ответы.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  return (
    <div className="partner-sheet">
      <div className="partner-aside">
        <h2 className="partner-ask">
          Хотите с&nbsp;нами{" "}
          <span>
            сотрудничать?
            <img src="/images/welcome-circle.svg" alt="" width={2461} height={421} />
          </span>
        </h2>
        <Illustration name="two-characters-with-plate" className="partner-drawing" />
      </div>

      {state.status === "ok" ? (
        <div role="status" className="form-done partner-done">
          <Illustration name="character-chef" className="form-done-drawing" />
          <p className="title-section mt-6">Спасибо!</p>
          <p className="mt-3">Запрос у&nbsp;нас&nbsp;— ответим в&nbsp;течение рабочего дня.</p>
        </div>
      ) : (
        <form ref={form} action={action} onSubmit={onSubmit} onInput={onEdit} noValidate className="hand-form">
          <Honeypot />

          <label className="form-field">
            <span className="form-label">Имя и&nbsp;фамилия</span>
            <input name="name" required autoComplete="name" placeholder="Иван Иванов" {...invalid("name")} />
            <HandLine variant={0} />
            {error("name")}
          </label>

          <label className="form-field">
            <span className="form-label">Телефон</span>
            <input name="phone" type="tel" required autoComplete="tel" placeholder="+7 (000) 000-00-00" onChange={onPhoneChange} {...invalid("phone")} />
            <HandLine variant={1} />
            {error("phone")}
          </label>

          <label className="form-field form-wide">
            <span className="form-label">Электронная почта</span>
            <input name="email" type="email" required autoComplete="email" placeholder="example@mail.com" {...invalid("email")} />
            <HandLine variant={2} />
            {error("email")}
          </label>

          <label className="form-field form-wide">
            <span className="form-label">Текст сообщения</span>
            <textarea name="message" rows={3} required maxLength={3000} placeholder="Какой проект хотите сделать вместе" {...invalid("message")} />
            <HandLine variant={0} />
            {error("message")}
          </label>

          <div className="form-wide form-finish">
            <ConsentBox invalid={invalid("consent")} error={error("consent")}>
              Согласен(-на) на{" "}
              <Link href="/soglasie" className="underline underline-offset-4" target="_blank">
                обработку персональных данных
              </Link>
            </ConsentBox>
            <button type="submit" disabled={pending} className="pill-button pill-button-dark form-submit">
              {pending ? "Отправляем…" : "Отправить запрос"}
            </button>
            {state.message && <p role="alert" className="form-error">{state.message}</p>}
          </div>
        </form>
      )}
    </div>
  );
}
