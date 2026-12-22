"use server";

import { clean, deliver, forgetLastFromClient, isBot, phoneLooksValid, tooManyFromClient } from "@/lib/leads";

export type LeadKind = "franchise" | "partner";

export type LeadState = {
  status: "idle" | "ok" | "error";
  message?: string;
  fieldErrors?: Partial<Record<"name" | "phone" | "consent", string>>;
};

const kindTitle: Record<LeadKind, string> = {
  franchise: "Заявка на франшизу",
  partner: "Заявка от партнёра",
};

export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  if (isBot(formData)) return { status: "ok", message: "Спасибо! Мы свяжемся с вами." };

  const kind = (clean(formData.get("kind")) as LeadKind) || "franchise";
  const name = clean(formData.get("name"), 120);
  const phone = clean(formData.get("phone"), 40);
  const city = clean(formData.get("city"), 120);
  const company = clean(formData.get("company"), 160);
  const comment = clean(formData.get("comment"), 2000);
  const consent = formData.get("consent") === "on";

  const fieldErrors: LeadState["fieldErrors"] = {};
  if (name.length < 2) fieldErrors.name = "Как к вам обращаться?";
  if (!phoneLooksValid(phone)) fieldErrors.phone = "Проверьте номер телефона";
  if (!consent) fieldErrors.consent = "Нужно согласие на обработку персональных данных";
  if (Object.keys(fieldErrors).length) return { status: "error", fieldErrors };

  if (await tooManyFromClient()) return { status: "error", message: "Слишком много заявок. Попробуйте позже или позвоните нам." };

  const text = [
    `🍽 ${kindTitle[kind] ?? kindTitle.franchise}`,
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    city && `Город: ${city}`,
    company && `Компания: ${company}`,
    comment && `Комментарий: ${comment}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    await deliver(text);
  } catch (error) {
    console.error("[lead] delivery failed", error);
    await forgetLastFromClient();
    return { status: "error", message: "Не получилось отправить заявку. Позвоните нам — ответим сразу." };
  }
  return { status: "ok", message: "Спасибо! Заявка у нас — свяжемся в течение рабочего дня." };
}
