/** Цели Метрики из КП: звонок, адрес и маршрут, мессенджеры/соцсети, заявки. */
export type Goal = "phone_click" | "route_click" | "map_open" | "messenger_click" | "franchise_lead" | "partner_lead" | "job_application";

type Ym = (id: number, method: string, ...args: unknown[]) => void;

export function reachGoal(goal: Goal) {
  const ym = (window as unknown as { ym?: Ym }).ym;
  const id = Number(process.env.NEXT_PUBLIC_METRIKA_ID);
  if (ym && id) ym(id, "reachGoal", goal);
}
