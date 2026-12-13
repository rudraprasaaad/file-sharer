import type { Route } from "next";

export const siteConfig = {
  name: "Fragment",
  tagline: "File sharing where the link is the key.",
  description:
    "Your files are encrypted before they leave your device. Whoever holds the link can open them. Nobody else can, including us.",

  footerNav: [
    {
      title: "Product",
      links: [
        { label: "Send files", href: "/#send" },
        { label: "How it works", href: "/#how-it-works" },
        { label: "Limits", href: "/#how-it-works" },
      ],
    },
    {
      title: "Trust",
      links: [
        { label: "Security model", href: "/#how-it-works" },
        { label: "What we can’t see", href: "/#how-it-works" },
        { label: "Report a vulnerability", href: "/#how-it-works" },
      ],
    },
  ] satisfies { title: string; links: { label: string; href: Route }[] }[],
} as const;
