"use server";

import { clean, deliver, forgetLastFromClient, isBot, phoneLooksValid, tooManyFromClient } from "@/lib/leads";
import { resumeProblem } from "@/content/jobs";

export type JobField = "name" | "phone" | "email" | "about" | "resume" | "consent";

export type JobState = {
  status: "idle" | "ok" | "error";
  message?: string;
  fieldErrors?: Partial<Record<JobField, string>>;
};

const OK = "Спасибо! Ваша заявка отправлена.";

export async function submitJob(_prev: JobState, formData: FormData): Promise<JobState> {
  if (isBot(formData)) return { status: "ok", message: OK };

  const name = clean(formData.get("name"), 120);
  const phone = clean(formData.get("phone"), 40);
  const email = clean(formData.get("email"), 160);
  const about = clean(formData.get("about"), 2000);
  const upload = formData.get("resume");
  // Пустое поле файла браузер присылает как файл нулевого размера без имени.
  const resume = upload instanceof File && upload.name && upload.size > 0 ? upload : undefined;

  const fieldErrors: JobState["fieldErrors"] = {};
  if (name.length < 2) fieldErrors.name = "Как вас зовут?";
  if (!phoneLooksValid(phone)) fieldErrors.phone = "Проверьте номер";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = "Проверьте адрес";
  if (!about) fieldErrors.about = "Хотя бы пару слов";
  const problem = resume && resumeProblem(resume);
  if (problem) fieldErrors.resume = problem;
  if (formData.get("consent") !== "on") fieldErrors.consent = "Нужно ваше согласие";
  if (Object.keys(fieldErrors).length) return { status: "error", fieldErrors };

  if (await tooManyFromClient()) {
    return { status: "error", message: "Слишком много анкет. Попробуйте позже или позвоните нам." };
  }

  const text = [
    "Анкета на работу со страницы «Карьера»",
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    `Почта: ${email}`,
    `О себе: ${about}`,
    !resume && "Резюме: не приложено",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    await deliver({ tag: "Карьера", name, replyTo: email, text, file: resume });
  } catch (error) {
    console.error("[job] delivery failed", error);
    await forgetLastFromClient();
    return { status: "error", message: "Не получилось отправить анкету. Попробуйте ещё раз или позвоните нам." };
  }
  return { status: "ok", message: OK };
}
