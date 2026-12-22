"use client";

import { useState } from "react";
import { reachGoal } from "@/lib/metrika";
import { BookletMap } from "./BookletMap";
import { HandDialog } from "./HandDialog";
import { HandUnderline } from "./HandUnderline";

/**
 * «Схема на горе»: схема из буклета в фирменном окне — от парковки до Ба.
 * Карта до курорта не нужна здесь: живая карта уже стоит на странице.
 */
export function FindMap() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="hand-link cursor-pointer"
        onClick={() => {
          setOpen(true);
          reachGoal("map_open");
        }}
      >
        Схема на горе
        <HandUnderline />
      </button>
      <HandDialog open={open} onClose={() => setOpen(false)} label="Схема: как подняться к Ба" className="find-dialog">
        <div className="find-dialog-body">
          <h2>От парковки до Ба</h2>
          <BookletMap />
        </div>
      </HandDialog>
    </>
  );
}
