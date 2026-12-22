"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { submitJob, type JobField, type JobState } from "@/app/actions/job";
import { resumeExtensions, resumeProblem, RESUME_MAX_MB } from "@/content/jobs";
import { Illustration } from "@/components/Illustration";
import { reachGoal } from "@/lib/metrika";

const initial: JobState = { status: "idle" };

/** Линии под полями (viewBox 0 0 100 12): длинные и спокойные, у каждого поля своя. */
const LINES = [
  "M.5 6.5C18 5 36 7.6 54 6.2S86 5.2 99.5 6.8",
  "M.5 5.4C22 7.4 41 5 62 6.4S90 7.2 99.5 5.2",
  "M.5 7C14 5.6 33 5.4 50 6.6S82 7.4 99.5 5.8",
];

function HandLine({ variant }: { variant: number }) {
  const d = LINES[variant % LINES.length];
  return (
    <svg aria-hidden viewBox="0 0 100 12" preserveAspectRatio="none" className="job-line">
      <path d={d} />
      <path d={d} pathLength={1} />
    </svg>
  );
}

/** 89991234567 → +7 (999) 123-45-67. Номера других стран (+375…, +996…) не трогаем. */
function formatPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (!digits || (value.trim().startsWith("+") && !digits.startsWith("7"))) return value;
  if (/^[78]/.test(digits)) digits = digits.slice(1);
  else if (!digits.startsWith("9")) return value;
  if (digits.length > 10) return value;
  let out = "+7";
  if (digits) out += ` (${digits.slice(0, 3)}`;
  if (digits.length > 3) out += `) ${digits.slice(3, 6)}`;
  if (digits.length > 6) out += `-${digits.slice(6, 8)}`;
  if (digits.length > 8) out += `-${digits.slice(8)}`;
  return out;
}

export function JobForm() {
  const [state, action, pending] = useActionState(submitJob, initial);
  const [file, setFile] = useState<{ name: string; problem?: string }>();
  // Какие поля начали исправлять после последнего ответа: их ошибки гаснут сразу, не дожидаясь новой отправки.
  const [edited, setEdited] = useState<{ after: JobState; fields: string[] }>({ after: initial, fields: [] });
  const form = useRef<HTMLFormElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "ok") {
      reachGoal("job_application");
      // Записка стала короткой — без этого человек остался бы смотреть на подвал.
      done.current?.scrollIntoView({ block: "center" });
    }
    if (state.fieldErrors) {
      const first = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      first?.focus({ preventScroll: true });
      // nearest: если поле уже на экране, страница не двигается вовсе.
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      first?.closest("label")?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    }
  }, [state]);

  if (state.status === "ok") {
    return (
      <div ref={done} role="status" className="job-done">
        <Illustration name="character-chef" priority className="job-done-drawing" />
        <p className="title-section mt-6">Ура, спасибо!</p>
        <p className="mt-7">{state.message}</p>
      </div>
    );
  }

  // Отправляем сами: после <form action> React очищает поля, и при ошибке пропали бы ответы и выбранный файл.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    if (file?.problem) return fileInput.current?.focus();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  const onPhone = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const erasing = (e.nativeEvent as InputEvent).inputType?.startsWith("delete");
    // При стирании и правке в середине номера не вмешиваемся — иначе прыгает курсор.
    if (!erasing && input.selectionStart === input.value.length) input.value = formatPhone(input.value);
  };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.currentTarget.files?.[0];
    setFile(picked && { name: picked.name, problem: resumeProblem(picked) });
  };

  const clearFile = () => {
    if (fileInput.current) fileInput.current.value = "";
    setFile(undefined);
    fileInput.current?.focus();
  };

  const onEdit = (e: FormEvent<HTMLFormElement>) => {
    const { name } = e.target as HTMLInputElement;
    if (!state.fieldErrors?.[name as JobField]) return;
    setEdited((prev) => ({ after: state, fields: prev.after === state ? [...prev.fields, name] : [name] }));
  };

  const err = state.fieldErrors ?? {};
  const shown = (name: JobField) => !!err[name] && !(edited.after === state && edited.fields.includes(name));
  const resumeError = file ? file.problem : shown("resume") ? err.resume : undefined;
  const invalid = (name: JobField) => ({
    "aria-invalid": shown(name),
    "aria-describedby": shown(name) ? `${name}-error` : undefined,
  });
  // Подсказка стоит в строке названия поля (absolute) и не двигает форму; исправленная — гаснет, а не пропадает рывком.
  const error = (name: JobField) =>
    err[name] && <span id={`${name}-error`} className={`job-error ${shown(name) ? "" : "is-fixed"}`}>{err[name]}</span>;

  return (
    <form ref={form} action={action} onSubmit={onSubmit} onInput={onEdit} noValidate className="job-form">
      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Сайт <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="job-field">
        <span className="job-label">Фамилия и имя</span>
        <input name="name" required autoComplete="name" placeholder="Иван Иванов" {...invalid("name")} />
        <HandLine variant={0} />
        {error("name")}
      </label>

      <label className="job-field">
        <span className="job-label">Телефон</span>
        <input name="phone" type="tel" required autoComplete="tel" placeholder="+7 (000) 000-00-00" onChange={onPhone} {...invalid("phone")} />
        <HandLine variant={1} />
        {error("phone")}
      </label>

      <label className="job-field job-wide">
        <span className="job-label">Почта</span>
        <input name="email" type="email" required autoComplete="email" placeholder="example@mail.com" {...invalid("email")} />
        <HandLine variant={2} />
        {error("email")}
      </label>

      <label className="job-field job-wide">
        <span className="job-label">Немного о себе</span>
        <textarea name="about" rows={2} required maxLength={2000} placeholder="Кем хотите работать, где работали, что умеете" {...invalid("about")} />
        <HandLine variant={0} />
        {error("about")}
      </label>

      <div className="job-resume job-wide">
        <Illustration name={file && !file.problem ? "plate-and-cutlery" : "plate-stack"} priority className="job-resume-drawing" />
        <div className="min-w-0">
          <p id="resume-label" className="job-label">Резюме, если есть</p>
          <label className="pill-button job-upload">
            <input
              ref={fileInput}
              type="file"
              name="resume"
              accept={resumeExtensions.join(",")}
              onChange={onFile}
              className="sr-only"
              aria-labelledby="resume-label"
              aria-describedby="resume-hint"
              aria-invalid={!!resumeError}
            />
            {file ? "Заменить файл" : "Загрузить файл"}
          </label>
          {/* Одна строка на всё: формат файла, имя выбранного или ошибка — высота не меняется. */}
          <div className="job-file">
            <span
              id="resume-hint"
              role={resumeError ? "alert" : undefined}
              className={resumeError ? "text-red-700" : file ? "job-file-name" : undefined}
            >
              {resumeError ?? file?.name ?? `PDF, Word или фото, до ${RESUME_MAX_MB} МБ`}
            </span>
            {file && (
              <button type="button" onClick={clearFile} aria-label="Убрать файл" className="job-file-clear">
                ×
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="job-wide job-finish">
        <label className="job-consent">
          <span className="job-check">
            <input type="checkbox" name="consent" required {...invalid("consent")} />
            <svg aria-hidden viewBox="0 0 28 28">
              <path d="M5 4.5C11 3.4 18 4 24 4.2c.8 6.4.6 13 .2 19.4-6.4 .8-13 .6-19.6 .2C3.8 17.5 4 11 4.4 4" />
              <path pathLength={1} d="M8 14.5c2 1.8 3.6 3.8 5 6.2C16.5 13 21 6.5 27.5 1.5" />
            </svg>
          </span>
          <span>
            Соглашаюсь на{" "}
            <Link href="/soglasie" className="underline underline-offset-4" target="_blank">
              обработку персональных данных
            </Link>{" "}
            в соответствии с{" "}
            <Link href="/politika" className="underline underline-offset-4" target="_blank">
              политикой
            </Link>
            {error("consent")}
          </span>
        </label>
        <button type="submit" disabled={pending} className="pill-button pill-button-dark job-submit">
          {pending ? "Отправляем…" : "Хочу работать у Ба"}
        </button>
        {state.message && <p role="alert" className="job-error">{state.message}</p>}
      </div>
    </form>
  );
}
