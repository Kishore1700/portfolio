"use client";

import { useRevealAll } from "./hooks";

/** Mounts once on the page and fades `.reveal` elements in as they scroll into view. */
export function Reveal() {
  useRevealAll();
  return null;
}
