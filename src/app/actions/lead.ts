"use server";

import { headers } from "next/headers";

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

// Простой лимит частоты в памяти процесса: на одном VPS этого достаточно.
const recent = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;

function tooMany(key: string) {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(key, hits);
  return hits.length > MAX_PER_WINDOW;
}

const clean = (value: FormDataEntryValue | null, max = 500) => String(value ?? "").trim().slice(0, max);

export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  // Honeypot: живой человек это поле не видит и не заполняет.
  if (clean(formData.get("website"))) return { status: "ok", message: "Спасибо! Мы свяжемся с вами." };

  const kind = (clean(formData.get("kind")) as LeadKind) || "franchise";
  const name = clean(formData.get("name"), 120);
  const phone = clean(formData.get("phone"), 40);
  const city = clean(formData.get("city"), 120);
  const company = clean(formData.get("company"), 160);
  const comment = clean(formData.get("comment"), 2000);
  const consent = formData.get("consent") === "on";

  const fieldErrors: LeadState["fieldErrors"] = {};
  if (name.length < 2) fieldErrors.name = "Как к вам обращаться?";
  if (phone.replace(/\D/g, "").length < 10) fieldErrors.phone = "Проверьте номер телефона";
  if (!consent) fieldErrors.consent = "Нужно согласие на обработку персональных данных";
  if (Object.keys(fieldErrors).length) return { status: "error", fieldErrors };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (tooMany(ip)) return { status: "error", message: "Слишком много заявок. Попробуйте позже или позвоните нам." };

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
    return { status: "error", message: "Не получилось отправить заявку. Позвоните нам — ответим сразу." };
  }
  return { status: "ok", message: "Спасибо! Заявка у нас — свяжемся в течение рабочего дня." };
}

/**
 * Доставка заявки. Telegram — если заданы TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID.
 * TODO: дублирование на почту через SMTP (nodemailer) после получения ящика заказчика.
 */
async function deliver(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.info("[lead] Telegram не настроен, заявка:\n" + text);
    return;
  }
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
  });
  if (!res.ok) throw new Error(`Telegram ${res.status}: ${await res.text()}`);
}
