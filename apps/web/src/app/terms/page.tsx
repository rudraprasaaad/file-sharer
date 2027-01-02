import type { Metadata } from "next";
import { ContactLink } from "@/components/doc/contact-link";
import { DocPage, type DocSection } from "@/components/doc/doc-page";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The short terms for using Fragment, a free demo project.",
};

const sections: readonly DocSection[] = [
  {
    id: "using",
    title: "Using Fragment",
    content: (
      <ul>
        <li>Send only files you have the right to share.</li>
        <li>
          Don’t use Fragment for anything illegal, including malware, content
          that exploits anyone, or material you don’t have permission to
          distribute.
        </li>
        <li>
          Don’t try to break, overload or get around the limits of the service.
        </li>
      </ul>
    ),
  },
  {
    id: "know",
    title: "What you should know",
    content: (
      <ul>
        <li>
          We can’t see what’s in a transfer, so we can’t check it. You can
          report a transfer from the page where you open it, and we can delete
          it.
        </li>
        <li>
          Transfers are deleted when they expire, and may be deleted sooner if
          they break these terms.
        </li>
        <li>
          There’s no guarantee the service will be available, or that a transfer
          will arrive. Don’t use Fragment as the only copy of anything
          important.
        </li>
        <li>Fragment may change or shut down at any time.</li>
        <li>
          To the extent the law allows, Fragment is provided without warranties,
          and we’re not liable for any loss from using it.
        </li>
      </ul>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    content: (
      <p>
        Email <ContactLink />.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <DocPage
      eyebrow="Terms"
      title="Terms of use"
      lead="Fragment is a personal demo project, offered for free, as it is."
      updated="3 January 2027"
      sections={sections}
    />
  );
}
