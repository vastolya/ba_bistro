"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ConsentBox, HandLine, Honeypot, onPhoneChange, useFieldErrors } from "./handForm";
import { submitJob, type JobField, type JobState } from "@/app/actions/job";
import { resumeExtensions, resumeProblem, RESUME_MAX_MB } from "@/content/jobs";
import { Illustration } from "@/components/Illustration";
import { reachGoal } from "@/lib/metrika";
import { userAgreementUrl } from "@/content/site";

const initial: JobState = { status: "idle" };

export function JobForm() {
  const [state, action, pending] = useActionState(submitJob, initial);
  const [file, setFile] = useState<{ name: string; problem?: string }>();
  const { form, err, onEdit, shown, invalid, error } = useFieldErrors<JobField>(state);
  const fileInput = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "ok") {
      reachGoal("job_application");
      // Записка стала короткой — без этого человек остался бы смотреть на подвал.
      done.current?.scrollIntoView({ block: "center" });
    }
  }, [state]);

  if (state.status === "ok") {
    return (
      <div ref={done} role="status" className="form-done">
        <Illustration name="character-chef" priority className="form-done-drawing" />
        <p className="title-section mt-6">{state.message}</p>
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

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.currentTarget.files?.[0];
    setFile(picked && { name: picked.name, problem: resumeProblem(picked) });
  };

  const clearFile = () => {
    if (fileInput.current) fileInput.current.value = "";
    setFile(undefined);
    fileInput.current?.focus();
  };

  const resumeError = file ? file.problem : shown("resume") ? err.resume : undefined;

  return (
    <form ref={form} action={action} onSubmit={onSubmit} onInput={onEdit} noValidate className="hand-form">
      <Honeypot />

      <label className="form-field">
        <span className="form-label">Фамилия и&nbsp;имя</span>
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
        <span className="form-label">Расскажите немного о&nbsp;себе</span>
        <textarea name="about" rows={2} required maxLength={2000} placeholder="Кем хотите работать, где работали, что умеете" {...invalid("about")} />
        <HandLine variant={0} />
        {error("about")}
      </label>

      <div className="job-resume form-wide">
        <Illustration name={file && !file.problem ? "plate-and-cutlery" : "plate-stack"} priority className="job-resume-drawing" />
        <div className="min-w-0">
          <p id="resume-label" className="form-label">Прикрепите резюме</p>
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
              {resumeError ?? file?.name ?? `Необязательно. PDF, Word или фото, до ${RESUME_MAX_MB} МБ`}
            </span>
            {file && (
              <button type="button" onClick={clearFile} aria-label="Убрать файл" className="job-file-clear">
                ×
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="form-wide form-finish">
        <ConsentBox invalid={invalid("consent")} error={error("consent")}>
            Согласен(-на) на{" "}
            <Link href="/soglasie" className="underline underline-offset-4" target="_blank">
              обработку персональных данных
            </Link>{" "}
            и&nbsp;с{" "}
            <a href={userAgreementUrl} className="underline underline-offset-4" target="_blank" rel="noopener">
              пользовательским соглашением
            </a>
        </ConsentBox>
        <button type="submit" disabled={pending} className="pill-button pill-button-dark form-submit">
          {pending ? "Отправляем…" : "Хочу работать в WRF"}
        </button>
        {state.message && <p role="alert" className="form-error">{state.message}</p>}
      </div>
    </form>
  );
}
