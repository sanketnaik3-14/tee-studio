"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  getCollectionHref,
  type CollectionFaq,
  type CollectionRecord,
} from "@/lib/catalog-types";

interface CollectionFaqProps {
  faqs: CollectionFaq[];
  parentCollection?: CollectionRecord;
  siblingCollections: CollectionRecord[];
}

export function CollectionFaq({
  faqs,
  parentCollection,
  siblingCollections,
}: CollectionFaqProps) {
  const [openFaqId, setOpenFaqId] = React.useState<string | null>(
    faqs[0]?.id ?? null
  );

  return (
    <section id="studio-notes" className="bg-surface">
      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-10">
        {/* 3-Question Collapsible FAQ Accordion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-4 flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Studio Notes
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Fabric, Care &amp; Gifting
            </h2>
          </div>

          <div className="lg:col-span-8 divide-y divide-border border-y border-border">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left font-body text-body-md font-semibold text-on-surface hover:text-tertiary transition-colors duration-state-change"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <ChevronDown
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  {isOpen && (
                    <div className="pb-4 font-body text-body-sm text-on-surface-muted max-w-prose">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sibling Collection Strip */}
        {siblingCollections.length > 0 && (
          <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="font-label text-label-md uppercase text-on-surface-muted">
              More in {parentCollection ? parentCollection.name : "the Studio"}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {siblingCollections.map((sibling) => (
                <Link
                  key={sibling.id}
                  href={getCollectionHref(sibling)}
                  className="px-4 py-2 rounded-sm border border-border bg-surface-card hover:border-primary hover:text-tertiary font-body text-body-sm text-on-surface transition-colors duration-state-change"
                >
                  {sibling.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
