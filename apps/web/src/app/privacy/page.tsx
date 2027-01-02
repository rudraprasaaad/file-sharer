import type { Metadata } from "next";
import Link from "next/link";
import { ContactLink } from "@/components/doc/contact-link";
import { DocPage, type DocSection } from "@/components/doc/doc-page";

export const metadata: Metadata = {
  title: "What we can’t see",
  description:
    "Everything Fragment stores, how long it keeps it, and who else is involved.",
};

const sections: readonly DocSection[] = [
  {
    id: "cant",
    title: "What we can’t see",
    content: (
      <p>
        Your files, their names and their types. They’re encrypted on your
        device with a key that only exists in your link, and we never receive
        that key.
      </p>
    ),
  },
  {
    id: "store",
    title: "What we store, and for how long",
    navLabel: "What we store",
    content: (
      <>
        <p>For each transfer, until it expires:</p>
        <ul>
          <li>
            the encrypted files and their encrypted names, which we can’t read
          </li>
          <li>how many files there are, and their encrypted sizes</li>
          <li>when the transfer was created and when it expires</li>
          <li>a hash of the password, if you set one</li>
          <li>a counter of recent password attempts</li>
        </ul>
        <p>
          When a transfer expires, its files are deleted automatically, usually
          within about 5 minutes. Its records are deleted at the same time, or
          within about 20 minutes if the transfer lasted 1 hour. If a deletion
          fails it’s retried, and any file left in storage is removed
          automatically after 8 days at most.
        </p>
        <p>
          An upload that’s started but never finished is deleted within about an
          hour and a half.
        </p>
      </>
    ),
  },
  {
    id: "reports",
    title: "Reports",
    content: (
      <>
        <p>
          If someone reports a transfer, we save the reason, their note and when
          it was sent. We don’t save who sent it or their IP address. Reports
          are deleted with the transfer, or sooner once we’ve dealt with them.
        </p>
        <p>
          A report never includes the key, so we can’t open the files to check
          them. Please don’t email us the link either.
        </p>
      </>
    ),
  },
  {
    id: "ip",
    title: "IP addresses",
    content: (
      <p>
        To stop abuse, we count requests per IP address. Those counts live only
        in our server’s memory, for about an hour. They’re never written to our
        database, and they disappear when the server restarts.
      </p>
    ),
  },
  {
    id: "others",
    title: "Who else is involved",
    content: (
      <>
        <ul>
          <li>
            <strong>Railway</strong> runs our server and database. It handles
            every request, so it sees your IP address.
          </li>
          <li>
            <strong>Cloudflare R2</strong> stores the encrypted files. It sees
            your IP address when you upload or download.
          </li>
        </ul>
        <p>
          Neither of them can read your files either. They only ever hold
          encrypted data.
        </p>
      </>
    ),
  },
  {
    id: "dont",
    title: "What we don’t do",
    content: (
      <ul>
        <li>No accounts, so we never have your name or email.</li>
        <li>No cookies, analytics or trackers.</li>
        <li>
          Fonts are served from our own site, so opening a page doesn’t contact
          Google or anyone else.
        </li>
      </ul>
    ),
  },
  {
    id: "questions",
    title: "Questions",
    content: (
      <p>
        Email <ContactLink />. How the encryption works is on the{" "}
        <Link href="/security">security page</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <DocPage
      eyebrow="Privacy"
      title="What we can’t see"
      lead="Fragment is designed so we can’t see what you send. Here is everything we do see, how long we keep it, and who else is involved."
      updated="3 January 2027"
      sections={sections}
    />
  );
}
