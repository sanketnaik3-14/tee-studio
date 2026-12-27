"use client";

import * as React from "react";
import { FilterSection } from "@/components/collection/FilterSection";
import {
  ART_STYLE_OPTIONS,
  BLANK_FIT_OPTIONS,
  COLLECTION_FILTER_COLORS,
  COLOR_SWATCHES,
  DESIGN_FORMAT_OPTIONS,
  MOOD_OPTIONS,
  type ArtStyle,
  type BlankFit,
  type CollectionRecord,
  type DesignFormat,
  type Mood,
  type ShirtColorFamily,
} from "@/lib/catalog-types";

export interface CollectionFacetCounts {
  categories: Record<string, number>;
  colors: Record<string, number>;
  formats: Record<string, number>;
  styles: Record<string, number>;
  moods: Record<string, number>;
  fits: Record<string, number>;
  subThemes: Record<string, number>;
}

interface CollectionFiltersProps {
  categories?: CollectionRecord[];
  selectedCategories?: string[];
  selectedColors: ShirtColorFamily[];
  selectedFormats: DesignFormat[];
  selectedStyles: ArtStyle[];
  selectedMoods: Mood[];
  selectedFits: BlankFit[];
  facetCounts: CollectionFacetCounts;
  onToggleCategory?: (slug: string) => void;
  onToggleColor: (value: ShirtColorFamily) => void;
  onToggleFormat: (value: DesignFormat) => void;
  onToggleStyle: (value: ArtStyle) => void;
  onToggleMood: (value: Mood) => void;
  onToggleFit: (value: BlankFit) => void;
}

interface CheckboxFacetRowProps {
  id: string;
  name: string;
  value: string;
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}

function CheckboxFacetRow({
  id,
  name,
  value,
  label,
  count,
  checked,
  onChange,
}: CheckboxFacetRowProps) {
  const disabled = count === 0 && !checked;
  return (
    <label
      htmlFor={id}
      className={`flex items-center justify-between gap-2 ${
        disabled ? "cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <span className="flex items-center gap-2">
        <input
          id={id}
          name={name}
          value={value}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          className="h-4 w-4 rounded-sm border-border accent-primary bg-surface-card disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <span
          className={`font-body text-body-sm ${
            disabled ? "text-on-surface-muted" : "text-on-surface"
          }`}
        >
          {label}
        </span>
      </span>
      <span className="font-label text-label-sm text-on-surface-muted tabular-nums">
        ({count})
      </span>
    </label>
  );
}

export function CollectionFilters({
  categories,
  selectedCategories = [],
  selectedColors,
  selectedFormats,
  selectedStyles,
  selectedMoods,
  selectedFits,
  facetCounts,
  onToggleCategory,
  onToggleColor,
  onToggleFormat,
  onToggleStyle,
  onToggleMood,
  onToggleFit,
}: CollectionFiltersProps) {
  const baseId = React.useId();

  const [openSections, setOpenSections] = React.useState({
    category: true,
    color: true,
    format: true,
    style: true,
    mood: true,
    fit: true,
  });

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex flex-col gap-6">
      {categories && categories.length > 0 && onToggleCategory && (
        <FilterSection
          title="Category"
          isOpen={openSections.category}
          onToggle={() => toggleSection("category")}
        >
          {categories.map((cat) => (
            <CheckboxFacetRow
              key={cat.slug}
              id={`${baseId}-category-${cat.slug}`}
              name="category"
              value={cat.slug}
              label={cat.navLabel ?? cat.name}
              count={facetCounts.categories[cat.slug] ?? 0}
              checked={selectedCategories.includes(cat.slug)}
              onChange={() => onToggleCategory(cat.slug)}
            />
          ))}
        </FilterSection>
      )}

      <FilterSection
        title="Shirt Color"
        isOpen={openSections.color}
        onToggle={() => toggleSection("color")}
      >
        {COLLECTION_FILTER_COLORS.map((colorId) => {
          const meta = COLOR_SWATCHES[colorId];
          const count = facetCounts.colors[colorId] ?? 0;
          const checked = selectedColors.includes(colorId);
          const disabled = count === 0 && !checked;
          const inputId = `${baseId}-color-${colorId}`;
          return (
            <label
              key={colorId}
              htmlFor={inputId}
              className={`flex items-center justify-between gap-2 ${
                disabled
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer group"
              }`}
            >
              <span className="flex items-center gap-2">
                <input
                  id={inputId}
                  name="color"
                  value={colorId}
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onToggleColor(colorId)}
                  className="sr-only"
                />
                <span
                  className={`w-4 h-4 rounded-full border shrink-0 transition-all duration-state-change ${
                    checked
                      ? "border-primary ring-2 ring-primary ring-offset-1"
                      : meta.lightSwatch
                      ? "border-secondary"
                      : "border-border"
                  }`}
                  style={{ backgroundColor: meta.hex }}
                  aria-hidden="true"
                />
                <span
                  className={`font-body text-body-sm ${
                    disabled
                      ? "text-on-surface-muted"
                      : checked
                      ? "font-semibold text-on-surface"
                      : "text-on-surface group-hover:text-tertiary"
                  }`}
                >
                  {meta.label}
                </span>
              </span>
              <span className="font-label text-label-sm text-on-surface-muted tabular-nums">
                ({count})
              </span>
            </label>
          );
        })}
      </FilterSection>

      <FilterSection
        title="Design Format"
        isOpen={openSections.format}
        onToggle={() => toggleSection("format")}
      >
        {DESIGN_FORMAT_OPTIONS.map((opt) => (
          <CheckboxFacetRow
            key={opt.value}
            id={`${baseId}-format-${opt.value}`}
            name="format"
            value={opt.value}
            label={opt.label}
            count={facetCounts.formats[opt.value] ?? 0}
            checked={selectedFormats.includes(opt.value)}
            onChange={() => onToggleFormat(opt.value)}
          />
        ))}
      </FilterSection>

      <FilterSection
        title="Art Style"
        isOpen={openSections.style}
        onToggle={() => toggleSection("style")}
      >
        {ART_STYLE_OPTIONS.map((opt) => (
          <CheckboxFacetRow
            key={opt.value}
            id={`${baseId}-style-${opt.value}`}
            name="style"
            value={opt.value}
            label={opt.label}
            count={facetCounts.styles[opt.value] ?? 0}
            checked={selectedStyles.includes(opt.value)}
            onChange={() => onToggleStyle(opt.value)}
          />
        ))}
      </FilterSection>

      <FilterSection
        title="Mood / Vibe"
        isOpen={openSections.mood}
        onToggle={() => toggleSection("mood")}
      >
        {MOOD_OPTIONS.map((opt) => (
          <CheckboxFacetRow
            key={opt.value}
            id={`${baseId}-mood-${opt.value}`}
            name="mood"
            value={opt.value}
            label={opt.label}
            count={facetCounts.moods[opt.value] ?? 0}
            checked={selectedMoods.includes(opt.value)}
            onChange={() => onToggleMood(opt.value)}
          />
        ))}
      </FilterSection>

      <FilterSection
        title="Blank Fit"
        isOpen={openSections.fit}
        onToggle={() => toggleSection("fit")}
        bordered={false}
      >
        {BLANK_FIT_OPTIONS.map((opt) => (
          <CheckboxFacetRow
            key={opt.value}
            id={`${baseId}-fit-${opt.value}`}
            name="fit"
            value={opt.value}
            label={opt.label}
            count={facetCounts.fits[opt.value] ?? 0}
            checked={selectedFits.includes(opt.value)}
            onChange={() => onToggleFit(opt.value)}
          />
        ))}
      </FilterSection>
    </div>
  );
}
