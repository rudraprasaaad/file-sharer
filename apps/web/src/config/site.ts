import type { Route } from "next";

interface FooterLink {
  readonly label: string;
  readonly href: Route;
}

interface FooterColumn {
  readonly title: string;
  readonly links: readonly (FooterLink | ExternalFooterLink)[];
}

interface ExternalFooterLink {
  readonly label: string;
  readonly externalHref: string;
}

const SOURCE_URL = "https://github.com/rudraprasaaad/file-sharer";

const footerNav: readonly FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Send files", href: "/#send" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Limits", href: "/security#limits" },
    ],
  },
  {
    title: "Trust",
    links: [
      { label: "Security model", href: "/security" },
      { label: "What we can’t see", href: "/privacy" },
      { label: "Report a vulnerability", href: "/security#report" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Source code", externalHref: SOURCE_URL },
    ],
  },
];

export const siteConfig = {
  name: "Fragment",
  tagline: "File sharing where the link is the key.",
  description:
    "Your files are encrypted before they leave your device. Whoever holds the link can open them. Nobody else can, including us.",

  contactEmail: "goudarudra23@gmail.com",
  sourceUrl: SOURCE_URL,

  footerNav,
} as const;
