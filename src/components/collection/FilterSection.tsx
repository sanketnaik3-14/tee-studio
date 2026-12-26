"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface FilterSectionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  bordered?: boolean;
  children: React.ReactNode;
}

export function FilterSection({
  title,
  isOpen,
  onToggle,
  bordered = true,
  children,
}: FilterSectionProps) {
  return (
    <div className={bordered ? "border-b border-border pb-4" : undefined}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between font-label text-label-md uppercase text-on-surface hover:text-tertiary transition-colors duration-state-change"
      >
        <span>{title}</span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        )}
      </button>

      {isOpen && <div className="mt-4 flex flex-col gap-2">{children}</div>}
    </div>
  );
}
