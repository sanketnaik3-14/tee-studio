"use client";

import * as React from "react";
import Link from "next/link";
import { X } from "lucide-react";
import {
  GARMENT_CARE_SUMMARY,
  GARMENT_TOLERANCE_NOTE,
  SIZE_GUIDE_MEASUREMENTS,
  type BlankFit,
} from "@/lib/catalog-types";

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  blankFit: BlankFit;
  modelNote: string;
}

type UnitMode = "both" | "in" | "cm";

export function SizeGuideModal({
  open,
  onClose,
  blankFit,
  modelNote,
}: SizeGuideModalProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const [unit, setUnit] = React.useState<UnitMode>("both");

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const rows = SIZE_GUIDE_MEASUREMENTS[blankFit];

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="size-guide-title"
      className="studio-dialog m-auto w-11/12 max-w-lg rounded-md border border-border bg-surface-card p-0 text-on-surface shadow-lg"
    >
      <div className="p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
          <h3
            id="size-guide-title"
            className="font-headline text-headline-md text-on-surface"
          >
            Comfort Colors 1717 Size Guide (in / cm)
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-on-surface-muted transition-colors duration-state-change hover:bg-surface-alt hover:text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Unit Toggle & Model Fit Reference */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-body text-body-sm text-on-surface-muted">
            {modelNote}
          </p>
          <div
            className="inline-flex rounded-sm border border-border bg-surface-alt p-0.5"
            role="group"
            aria-label="Measurement units"
          >
            {(
              [
                { id: "both", label: "in / cm" },
                { id: "in", label: "in" },
                { id: "cm", label: "cm" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={unit === opt.id}
                onClick={() => setUnit(opt.id)}
                className={`px-2 py-1 rounded-sm font-label text-label-sm uppercase transition-colors duration-state-change ${
                  unit === opt.id
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-muted hover:text-on-surface"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <table className="w-full text-left font-body text-body-sm border-collapse">
          <thead>
            <tr className="border-b border-border font-label text-label-sm uppercase text-on-surface-muted">
              <th className="py-2">Size</th>
              <th className="py-2">Chest Width</th>
              <th className="py-2">Body Length</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border tabular-nums">
            {rows.map((row) => (
              <tr key={row.size}>
                <td className="py-2.5 font-semibold text-on-surface">
                  {row.size}
                </td>
                <td className="py-2.5 text-on-surface">
                  {unit === "both"
                    ? `${row.chestIn} / ${row.chestCm} cm`
                    : unit === "in"
                    ? row.chestIn
                    : `${row.chestCm} cm`}
                </td>
                <td className="py-2.5 text-on-surface">
                  {unit === "both"
                    ? `${row.lengthIn} / ${row.lengthCm} cm`
                    : unit === "in"
                    ? row.lengthIn
                    : `${row.lengthCm} cm`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="rounded-sm bg-surface-alt px-3 py-2.5 font-body text-body-sm text-on-surface-muted flex flex-col gap-1.5">
          <p>
            {GARMENT_TOLERANCE_NOTE} Pre-shrunk 6.1 oz (207 GSM) ring-spun US
            cotton runs true to size; size up one for an oversized drape.
          </p>
          <p className="text-on-surface">
            <strong className="font-semibold">Care:</strong>{" "}
            {GARMENT_CARE_SUMMARY}.
          </p>
          <Link
            href="/size-guide"
            onClick={onClose}
            className="self-start font-label text-label-sm uppercase text-tertiary hover:underline underline-offset-4"
          >
            Full Size &amp; Care Guide →
          </Link>
        </div>
      </div>
    </dialog>
  );
}
