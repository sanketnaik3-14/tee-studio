"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCart } from "@/components/cart/CartProvider";
import { useEstimatedDeliveryRange } from "@/components/shared/useEstimatedDeliveryRange";
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  formatPrice,
} from "@/lib/catalog-types";

export function CartDrawer() {
  const {
    items,
    isOpen,
    itemCount,
    subtotalCents,
    shippingCents,
    remainingForFreeShippingCents,
    freeShippingProgressPct,
    setCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  const estimatedDelivery = useEstimatedDeliveryRange();
  const [checkoutNotice, setCheckoutNotice] = React.useState<string | null>(
    null
  );

  const handleOpenChange = React.useCallback(
    (open: boolean) => {
      if (!open) {
        setCheckoutNotice(null);
      }
      setCartOpen(open);
    },
    [setCartOpen]
  );

  const unlockedFreeShipping =
    subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS && subtotalCents > 0;

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md bg-surface border-l border-border p-0 gap-0 flex flex-col"
      >
        <SheetHeader className="border-b border-border px-6 py-4">
          <div className="flex items-center gap-2 pr-8">
            <ShoppingBag
              className="h-5 w-5 text-on-surface"
              aria-hidden="true"
            />
            <SheetTitle className="font-headline text-headline-md text-on-surface">
              Your Bag{" "}
              <span className="font-label text-label-md text-on-surface-muted tabular-nums">
                ({itemCount})
              </span>
            </SheetTitle>
          </div>
          <SheetDescription className="sr-only">
            Shopping bag items, free shipping progress, and express checkout
            options.
          </SheetDescription>
        </SheetHeader>

        {/* Free Shipping Progress Strip ($50 threshold) */}
        <div className="border-b border-border bg-surface-alt px-6 py-3 flex flex-col gap-2">
          <div className="flex items-center gap-2 font-body text-body-sm">
            {unlockedFreeShipping ? (
              <>
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span className="font-medium text-success">
                  You&apos;ve unlocked FREE US shipping!
                </span>
              </>
            ) : (
              <>
                <Truck
                  className="h-4 w-4 shrink-0 text-on-surface"
                  aria-hidden="true"
                />
                <span className="text-on-surface">
                  Add{" "}
                  <strong className="tabular-nums font-semibold">
                    {formatPrice(remainingForFreeShippingCents)}
                  </strong>{" "}
                  more for{" "}
                  <span className="font-semibold text-success">
                    FREE US shipping
                  </span>{" "}
                  ($50 threshold)
                </span>
              </>
            )}
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-valuenow={freeShippingProgressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Free shipping threshold progress"
          >
            <div
              className={`h-full rounded-full transition-all duration-surface-enter ease-surface-enter ${
                unlockedFreeShipping ? "bg-success" : "bg-primary"
              }`}
              style={{ width: `${freeShippingProgressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 py-12 text-center">
              <ShoppingBag
                className="h-8 w-8 text-on-surface-muted"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <p className="font-headline text-headline-md text-on-surface">
                  Your bag is empty
                </p>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Explore original graphic tees printed to order in the US on
                  6.1 oz garment-dyed Comfort Colors 1717 cotton.
                </p>
              </div>
              <Link
                href="/collections/bookish-shirts"
                onClick={closeCart}
                className="inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3 font-label text-label-md uppercase tracking-wider text-on-primary transition-colors duration-state-change hover:bg-tertiary hover:text-on-tertiary"
              >
                Shop Bookish Shirts
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-sm border border-border bg-surface-alt"
                  >
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-2 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="font-body text-body-sm font-semibold text-on-surface hover:text-tertiary transition-colors duration-state-change line-clamp-2"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 font-label text-label-sm uppercase text-on-surface-muted">
                          {item.colorLabel} · Size {item.size}
                        </p>
                      </div>
                      <span className="font-body text-body-sm font-semibold tabular-nums text-on-surface shrink-0">
                        {formatPrice(item.priceCents * item.quantity)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-sm border border-border bg-surface-card">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${item.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-on-surface hover:bg-surface-alt hover:text-tertiary transition-colors duration-state-change"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-8 text-center font-label text-label-sm tabular-nums text-on-surface">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity + 1)
                          }
                          aria-label={`Increase quantity of ${item.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-on-surface hover:bg-surface-alt hover:text-tertiary transition-colors duration-state-change"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.title} from bag`}
                        className="inline-flex items-center gap-1 font-body text-body-sm text-on-surface-muted hover:text-error transition-colors duration-state-change"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals & Express Checkout */}
        {items.length > 0 && (
          <div className="border-t border-border bg-surface-alt px-6 py-4 flex flex-col gap-3">
            <div className="flex flex-col gap-1.5 font-body text-body-sm">
              <div className="flex items-center justify-between">
                <span className="text-on-surface-muted">Subtotal</span>
                <span className="font-semibold tabular-nums text-on-surface">
                  {formatPrice(subtotalCents)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-muted">US Shipping</span>
                <span
                  className={`font-semibold tabular-nums ${
                    shippingCents === 0 ? "text-success" : "text-on-surface"
                  }`}
                >
                  {shippingCents === 0 ? "FREE" : formatPrice(shippingCents)}
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface-muted">
                <span>Est. Delivery</span>
                <span className="font-semibold text-on-surface">
                  {estimatedDelivery}
                </span>
              </div>
            </div>

            {checkoutNotice && (
              <p
                role="status"
                className="rounded-sm border border-border bg-surface-card px-3 py-2 font-body text-body-sm text-on-surface"
              >
                {checkoutNotice}
              </p>
            )}

            <button
              type="button"
              onClick={() =>
                setCheckoutNotice(
                  `Guest checkout ready for ${itemCount} edition${
                    itemCount === 1 ? "" : "s"
                  } (${formatPrice(subtotalCents + shippingCents)} total).`
                )
              }
              className="w-full inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3.5 font-label text-label-md uppercase tracking-wider text-on-primary transition-colors duration-state-change ease-state-change hover:bg-tertiary hover:text-on-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Guest Checkout — {formatPrice(subtotalCents + shippingCents)}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setCheckoutNotice(
                    "Apple Pay express checkout preview selected."
                  )
                }
                className="rounded-sm border border-border bg-surface-card px-3 py-2 font-label text-label-md text-on-surface transition-colors duration-state-change hover:border-primary"
              >
                Apple Pay
              </button>
              <button
                type="button"
                onClick={() =>
                  setCheckoutNotice(
                    "Google Pay express checkout preview selected."
                  )
                }
                className="rounded-sm border border-border bg-surface-card px-3 py-2 font-label text-label-md text-on-surface transition-colors duration-state-change hover:border-primary"
              >
                Google Pay
              </button>
            </div>

            <p className="text-center font-body text-body-sm text-on-surface-muted">
              30-Day Print &amp; Quality Guarantee · US printed to order
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
