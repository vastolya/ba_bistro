"use client";

import type { ComponentProps } from "react";
import { reachGoal, type Goal } from "@/lib/metrika";

/** Внешняя ссылка или tel:, клик по которой отправляет цель в Метрику. */
export function GoalLink({ goal, onClick, ...props }: ComponentProps<"a"> & { goal: Goal }) {
  return (
    <a
      {...props}
      onClick={(event) => {
        reachGoal(goal);
        onClick?.(event);
      }}
    />
  );
}
