"use server";

import { clean, deliver, isBot, phoneLooksValid, tooManyFromClient } from "@/lib/leads";
import { jobRoles, jobSchedules } from "@/content/jobs";

export type JobState = {
  status: "idle" | "ok" | "error";
  message?: string;
  fieldErrors?: Partial<Record<"name" | "phone" | "role" | "consent", string>>;
  /** Что ввёл человек: React сбрасывает форму после отправки, а при ошибке ответы терять нельзя. */
  values?: Record<string, string>;
};

const OK = "Спасибо! Анкета у нас — позвоним, чтобы договориться о встрече.";

export async function submitJob(_prev: JobState, formData: FormData): Promise<JobState> {
  if (isBot(formData)) return { status: "ok", message: OK };

  const name = clean(formData.get("name"), 120);
  const phone = clean(formData.get("phone"), 40);
  const role = clean(formData.get("role"), 60);
  const roleOther = clean(formData.get("roleOther"), 120);
  const schedule = clean(formData.get("schedule"), 40);
  const experience = clean(formData.get("experience"), 2000);
  const resume = clean(formData.get("resume"), 300);
  const consent = formData.get("consent") === "on";

  const fieldErrors: JobState["fieldErrors"] = {};
  if (name.length < 2) fieldErrors.name = "Как к вам обращаться?";
  if (!phoneLooksValid(phone)) fieldErrors.phone = "Проверьте номер телефона";
  if (!(jobRoles as readonly string[]).includes(role)) fieldErrors.role = "Выберите, кем хотите работать";
  if (!consent) fieldErrors.consent = "Нужно согласие на обработку персональных данных";
  const values = { name, phone, role, roleOther, schedule, experience, resume };
  if (Object.keys(fieldErrors).length) return { status: "error", fieldErrors, values };

  if (await tooManyFromClient()) {
    return { status: "error", message: "Слишком много анкет. Попробуйте позже или позвоните нам.", values };
  }

  const text = [
    "👩‍🍳 Анкета на работу",
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    `Должность: ${role === "Другое" && roleOther ? roleOther : role}`,
    (jobSchedules as readonly string[]).includes(schedule) && `Формат: ${schedule}`,
    experience && `Опыт и о себе: ${experience}`,
    resume && `Резюме: ${resume}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    await deliver(text);
  } catch (error) {
    console.error("[job] delivery failed", error);
    return { status: "error", message: "Не получилось отправить анкету. Позвоните нам — ответим сразу.", values };
  }
  return { status: "ok", message: OK };
}
