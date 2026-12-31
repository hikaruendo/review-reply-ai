import type { Metadata } from "next";

import { siteConfig } from "@/lib/site";
import type { Locale } from "@/lib/i18n/dictionaries";

/**
 * Canonical and language links for one page. Metadata set in a layout is
 * inherited by every page below it, so each page has to name its own address.
 *
 * @param path Path after the language, such as "/privacy". Empty for the home page.
 */
export function pageAlternates(lang: Locale, path = ""): Metadata["alternates"] {
  return {
    canonical: `${siteConfig.url}/${lang}${path}`,
    languages: {
      ja: `${siteConfig.url}/ja${path}`,
      en: `${siteConfig.url}/en${path}`,
    },
  };
}
