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
 * Без SMTP_* на своём компьютере заявка пишется в лог, а на сервере — ошибка:
 * гость не должен видеть «отправлено», если заявка никуда не ушла.
 */
export async function deliver({ tag, name, replyTo, text, file }: Lead) {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass } = process.env;
  const subject = `[Сайт БА: ${tag}] ${name.replace(/\s+/g, " ")}`;
  if (!host || !user || !pass) {
    if (process.env.NODE_ENV === "production") throw new Error("Почта для заявок не настроена: задайте SMTP_HOST, SMTP_USER, SMTP_PASSWORD");
    console.info(`[lead] SMTP не настроен, заявка:\n${subject}\n${text}${file ? `\nФайл: ${file.name} (${file.size} байт)` : ""}`);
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
    to: process.env.LEADS_TO || site.email,
    replyTo: { name, address: replyTo },
    subject,
    text,
    attachments: file ? [{ filename: file.name, content: Buffer.from(await file.arrayBuffer()) }] : [],
  });
}
