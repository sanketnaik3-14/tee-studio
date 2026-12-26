"use client";

import * as React from "react";
import { getEstimatedDeliveryRange } from "@/lib/catalog-types";

const SERVER_FALLBACK_RANGE = "7–11 business days";

let cachedClientRange: string | null = null;

function subscribeNoop(): () => void {
  return () => {};
}

function getClientSnapshot(): string {
  if (cachedClientRange === null) {
    cachedClientRange = getEstimatedDeliveryRange();
  }
  return cachedClientRange;
}

function getServerSnapshot(): string {
  return SERVER_FALLBACK_RANGE;
}

export function useEstimatedDeliveryRange(): string {
  return React.useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot
  );
}
