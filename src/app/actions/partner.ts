"use server";

import { clean, deliver, forgetLastFromClient, isBot, phoneLooksValid, tooManyFromClient } from "@/lib/leads";

export type PartnerField = "name" | "phone" | "email" | "message" | "consent";

export type PartnerState = {
  status: "idle" | "ok" | "error";
  message?: string;
  fieldErrors?: Partial<Record<PartnerField, string>>;
};

const OK = "Спасибо! Запрос у нас — ответим в течение рабочего дня.";

/** Запрос на сотрудничество со страницы «Партнёрам» (PartnerForm). Тексты ошибок короткие: стоят в строке названия поля. */
export async function submitPartner(_prev: PartnerState, formData: FormData): Promise<PartnerState> {
  if (isBot(formData)) return { status: "ok", message: OK };

  const name = clean(formData.get("name"), 120);
  const phone = clean(formData.get("phone"), 40);
  const email = clean(formData.get("email"), 160);
  const message = clean(formData.get("message"), 3000);

  const fieldErrors: PartnerState["fieldErrors"] = {};
  if (name.length < 2) fieldErrors.name = "Как вас зовут?";
  if (!phoneLooksValid(phone)) fieldErrors.phone = "Проверьте номер";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = "Проверьте адрес";
  if (!message) fieldErrors.message = "Пара слов об идее";
  if (formData.get("consent") !== "on") fieldErrors.consent = "Нужно ваше согласие";
  if (Object.keys(fieldErrors).length) return { status: "error", fieldErrors };

  if (await tooManyFromClient()) {
    return { status: "error", message: "Слишком много запросов. Попробуйте позже или позвоните нам." };
  }

  const text = ["Запрос на сотрудничество со страницы «Партнёрам»", `Имя: ${name}`, `Телефон: ${phone}`, `Почта: ${email}`, `Сообщение: ${message}`].join("\n");

  try {
    await deliver({ tag: "Партнёрам", name, replyTo: email, text });
  } catch (error) {
    console.error("[partner] delivery failed", error);
    await forgetLastFromClient();
    return { status: "error", message: "Не получилось отправить. Попробуйте ещё раз или позвоните нам." };
  }
  return { status: "ok", message: OK };
}
