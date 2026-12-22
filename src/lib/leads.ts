/**
 * Общее для всех заявок с сайта (франшиза, партнёры, анкета на работу):
 * очистка полей, лимит частоты и доставка в Telegram. Только для серверного кода (server actions).
 */
import { headers } from "next/headers";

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

/** Подпись к файлу в Telegram короче обычного сообщения. */
const CAPTION_MAX = 1024;

/**
 * Доставка заявки, при необходимости с файлом (резюме). Telegram — если заданы TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID.
 * TODO: дублирование на почту через SMTP (nodemailer) после получения ящика заказчика.
 */
export async function deliver(text: string, file?: File) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.info("[lead] Telegram не настроен, заявка:\n" + text + (file ? `\nФайл: ${file.name} (${file.size} байт)` : ""));
    return;
  }

  const send = async (method: string, init: RequestInit) => {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: "POST", ...init });
    if (!res.ok) throw new Error(`Telegram ${res.status}: ${await res.text()}`);
  };

  const fitsCaption = text.length <= CAPTION_MAX;
  if (file) {
    const body = new FormData();
    body.set("chat_id", chatId);
    if (fitsCaption) body.set("caption", text);
    body.set("document", file, file.name);
    await send("sendDocument", { body });
    if (fitsCaption) return;
  }
  await send("sendMessage", {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
  });
}
