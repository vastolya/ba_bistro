/**
 * Анкета на работу (/rabota): кого ищем и в каком формате.
 * TODO(заказчик): актуальный список вакансий, условия (график, оплата, питание, жильё) — сейчас общий набор ролей.
 */
export const jobRoles = [
  "Повар",
  "Официант",
  "Бармен",
  "Хостес",
  "Администратор",
  "Мойщик посуды",
  "Другое",
] as const;

export const jobSchedules = ["На сезон", "Постоянно", "Подработка"] as const;

export type JobRole = (typeof jobRoles)[number];
export type JobSchedule = (typeof jobSchedules)[number];
