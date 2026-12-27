/**
 * Общее для всех заявок с сайта (партнёры, анкета на работу):
 * очистка полей, лимит частоты и доставка на почту. Только для серверного кода (server actions).
 */
import { headers } from "next/headers";
import nodemailer from "nodemailer";
import { site } from "@/content/site";

// Простой лимит частоты в памяти процесса: на одном VPS этого достаточно.
const recent = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;

/** true — с этого адреса за последние 10 минут уже было больше трёх заявок. */
export async function tooManyFromClient() {
  const ip = await clientIp();
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

/** Не засчитывать последнюю заявку с этого адреса: она не дошла, и человек отправит её ещё раз. */
export async function forgetLastFromClient() {
  recent.get(await clientIp())?.pop();
}

const clientIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

export const clean = (value: FormDataEntryValue | null, max = 500) => String(value ?? "").trim().slice(0, max);

/** Honeypot: живой человек скрытое поле «Сайт» не видит и не заполняет. */
export const isBot = (formData: FormData) => Boolean(clean(formData.get("website")));

export const phoneLooksValid = (phone: string) => phone.replace(/\D/g, "").length >= 10;

type Lead = {
  /** Пометка в начале темы письма: по ней заявки видно в общем ящике и можно настроить правило сортировки. */
  tag: string;
  name: string;
  /** Почта автора заявки: «Ответить» в письме пишет сразу ему. */
  replyTo: string;
  text: string;
  file?: File;
};

/**
 * Доставка заявки письмом на LEADS_TO (по умолчанию — почта ресторана), резюме — вложением.
 * Есть RESEND_API_KEY — отправляет Resend, иначе — SMTP_*. Без обоих на своём компьютере заявка пишется в лог, а на сервере — ошибка:
 * гость не должен видеть «отправлено», если заявка никуда не ушла.
 */
export async function deliver(lead: Lead) {
  const { tag, name, replyTo, text, file } = lead;
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass } = process.env;
  const subject = `[Сайт БА: ${tag}] ${name.replace(/\s+/g, " ")}`;
  const to = process.env.LEADS_TO || site.email;
  if (process.env.RESEND_API_KEY) return sendWithResend(process.env.RESEND_API_KEY, to, subject, lead);
  if (!host || !user || !pass) {
    if (process.env.NODE_ENV === "production") throw new Error("Почта для заявок не настроена: задайте RESEND_API_KEY или SMTP_HOST, SMTP_USER, SMTP_PASSWORD");
    console.info(`[lead] Почта не настроена, заявка:\n${subject}\n${text}${file ? `\nФайл: ${file.name} (${file.size} байт)` : ""}`);
    return;
  }

  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465, // на 587 — только через STARTTLS: в письме персональные данные
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 30_000,
  });
  await transport.sendMail({
    from: { name: "Сайт БА", address: process.env.SMTP_FROM || user },
    to,
    replyTo: { name, address: replyTo },
    subject,
    text,
    attachments: file ? [{ filename: file.name, content: Buffer.from(await file.arrayBuffer()) }] : [],
  });
}

/** Resend по HTTP: порты SMTP на VPS часто закрыты. */
async function sendWithResend(apiKey: string, to: string, subject: string, { replyTo, text, file }: Lead) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      // onboarding@resend.dev работает без своего домена, но только на почту владельца аккаунта Resend.
      from: process.env.RESEND_FROM || "BA site <onboarding@resend.dev>",
      to,
      reply_to: replyTo,
      subject,
      text,
      attachments: file ? [{ filename: file.name, content: Buffer.from(await file.arrayBuffer()).toString("base64") }] : undefined,
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
}
