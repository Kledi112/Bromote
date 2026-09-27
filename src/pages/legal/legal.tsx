import { useEffect } from "react";

/** Actual creation date of the legal pages. Do not backdate. */
export const LEGAL_UPDATED = "September 27, 2026";

/** Sets a sensible document title + meta description for a legal page. */
export function useLegalMeta(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | Bromote`;
    const tag = document.querySelector('meta[name="description"]');
    if (tag) tag.setAttribute("content", description);
    return () => {
      document.title = "Bromote - The Founder-to-Founder Distribution Layer";
    };
  }, [title, description]);
}
