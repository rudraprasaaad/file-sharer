import type { Metadata } from "next";
import Link from "next/link";
import {
  IV_BYTES,
  KEY_BYTES,
  LIMITS,
  PASSWORD_ATTEMPTS_PER_WINDOW,
  PASSWORD_LOCK_SECONDS,
  RATE_LIMITS,
  UPLOAD_URL_TTL_SECONDS,
} from "@file-sharer/shared";
import { ContactLink } from "@/components/doc/contact-link";
import { DocCallout } from "@/components/doc/doc-callout";
import { DocPage, type DocSection } from "@/components/doc/doc-page";
import { DocTable } from "@/components/doc/doc-table";
import { siteConfig } from "@/config/site";
import { EXPIRY_CHOICES } from "@/features/upload/upload-config";
import { formatBytes, formatMiB } from "@/lib/format-bytes";

export const metadata: Metadata = {
  title: "Security model",
  description:
    "How Fragment protects your files, what that protects against, and where the limits are.",
};

const WINDOW_NAMES = {
  [60 * 60 * 1000]: "hour",
  [60 * 1000]: "minute",
} as const;

function describeRate({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: keyof typeof WINDOW_NAMES;
}): string {
  return `${limit} per ${WINDOW_NAMES[windowMs]}, per network`;
}

const expiryChoices = new Intl.ListFormat("en-GB", {
  type: "disjunction",
}).format(EXPIRY_CHOICES.map((choice) => choice.label));

const sections: readonly DocSection[] = [
  {
    id: "key",
    title: "The key lives in the link",
    content: (
      <>
        <p>
          When you send files, your browser creates a random {KEY_BYTES * 8}-bit
          key. It never leaves your device except inside the link you share,
          after the <code>#</code>. That part of a link, called the fragment, is
          never sent to any server by your browser. Our server only ever sees
          the part before it.
        </p>
        <DocCallout>
          <strong>The link is the key.</strong> Anyone with the full link can
          open the files. Anyone without it, including us, can’t.
        </DocCallout>
      </>
    ),
  },
  {
    id: "process",
    title: "What happens to your files",
    content: (
      <>
        <ol>
          <li>
            Your browser splits each file into{" "}
            {formatMiB(LIMITS.defaultChunkBytes)} chunks.
          </li>
          <li>
            It encrypts every chunk with <strong>AES-256-GCM</strong>, using a
            fresh random {IV_BYTES}-byte nonce for each one.
          </li>
          <li>
            Each chunk is bound to its exact place: which file it belongs to,
            its position, and whether it’s the last one, using GCM’s
            authenticated data. A chunk that is swapped, reordered, dropped or
            taken from another file fails to decrypt, so tampering is caught
            instead of silently corrupting the file.
          </li>
          <li>
            The file’s name, type and size are encrypted the same way, with the
            same key.
          </li>
          <li>
            The encrypted chunks go straight from your browser to storage
            (Cloudflare R2) through short-lived upload links. Your file bytes
            never pass through our API server.
          </li>
        </ol>
        <p>
          The receiver’s browser does all of this in reverse. Each chunk is
          checked and decrypted on their device before anything is saved.
        </p>
      </>
    ),
  },
  {
    id: "server",
    title: "What the server knows",
    content: (
      <DocTable
        label="What the server knows and doesn’t know"
        head={["The server knows", "The server doesn’t know"]}
        rows={[
          [
            "That a transfer exists, when it was created and when it expires",
            "File names, types or contents",
          ],
          ["How many files it holds, and their encrypted sizes", "The key"],
          [
            "A hash of the password, if you set one (Argon2id)",
            "The password itself",
          ],
          [
            <>
              Your IP address while it handles a request (
              <Link href="/privacy">see Privacy</Link>)
            </>,
            null,
          ],
        ]}
      />
    ),
  },
  {
    id: "password",
    title: "About the password",
    content: (
      <>
        <p>
          The password is an extra lock on the door, not part of the encryption.
          Our server checks it before handing out download links, so someone who
          has the link but not the password can’t download the files.
        </p>
        <p>
          It’s stored only as an Argon2id hash. Each transfer allows{" "}
          {PASSWORD_ATTEMPTS_PER_WINDOW} attempts every{" "}
          {PASSWORD_LOCK_SECONDS / 60} minutes, and every attempt is counted
          before the password is checked, so guesses from many machines at once
          can’t slip past the limit.
        </p>
      </>
    ),
  },
  {
    id: "protects",
    title: "What this protects against",
    content: (
      <ul>
        <li>
          <strong>A breach of our database or storage.</strong> An attacker gets
          only encrypted chunks and metadata they can’t decrypt.
        </li>
        <li>
          <strong>Us.</strong> We can’t read what you send, even if we wanted to
          or were asked to.
        </li>
        <li>
          <strong>Tampering in storage.</strong> Changed or rearranged chunks
          are detected on the receiver’s device.
        </li>
      </ul>
    ),
  },
  {
    id: "limits-of-model",
    title: "What it doesn’t protect against",
    content: (
      <ul>
        <li>
          <strong>Anyone who gets the full link.</strong> If the link leaks, the
          files leak, unless you also set a password and didn’t share it the
          same way.
        </li>
        <li>
          <strong>Malicious code from us.</strong> Like every encrypted web app,
          Fragment trusts the JavaScript our server sends to your browser.
          Changed code could leak the key. The source is public on{" "}
          <a href={siteConfig.sourceUrl} rel="noopener">
            GitHub
          </a>
          , but your browser can’t prove it is running exactly that code.
        </li>
        <li>
          <strong>What isn’t encrypted:</strong> how many files there are,
          roughly how big they are, when they were sent, and the IP addresses
          our infrastructure sees.
        </li>
        <li>
          <strong>A compromised device</strong> on either end.
        </li>
      </ul>
    ),
  },
  {
    id: "known",
    title: "Known limitations",
    content: (
      <ul>
        <li>
          <strong>Password lockout can be abused.</strong> Someone who has the
          link can keep a transfer locked by guessing wrong on purpose, and the
          real recipient has to wait. Fixing this would need accounts or
          CAPTCHAs, which go against what Fragment is.
        </li>
        <li>
          <strong>Expiry counts from when you start sending,</strong> not from
          when the upload finishes.
        </li>
        <li>
          <strong>Large downloads in Firefox and Safari</strong> are assembled
          in memory before saving. Chrome and Edge write straight to disk.
        </li>
        <li>
          <strong>Very slow connections:</strong> upload links last at most{" "}
          {UPLOAD_URL_TTL_SECONDS / 3600} hours, or the transfer’s lifetime if
          that’s shorter. An upload that takes longer has to start again.
        </li>
      </ul>
    ),
  },
  {
    id: "limits",
    title: "Limits",
    content: (
      <>
        <DocTable
          label="Limits"
          head={["Limit", "Value"]}
          rows={[
            ["Files per transfer", `Up to ${LIMITS.maxFilesPerTransfer}`],
            [
              "Size",
              `${formatBytes(LIMITS.maxFileBytes)} per file, ${formatBytes(LIMITS.maxTransferBytes)} per transfer`,
            ],
            ["Expiry", expiryChoices],
            ["New transfers", describeRate(RATE_LIMITS.createTransfer)],
            ["Other requests", describeRate(RATE_LIMITS.otherRequests)],
          ]}
        />
        <p>
          These keep Fragment free to run as a demo project, and stop any one
          person from filling the storage.
        </p>
      </>
    ),
  },
  {
    id: "report",
    title: "Report a vulnerability",
    content: (
      <>
        <p>
          If you find a security problem, please email <ContactLink />. Include
          what you found, how to reproduce it, and what an attacker could do
          with it.
        </p>
        <ul>
          <li>We aim to reply within a week.</li>
          <li>
            Please don’t access other people’s transfers, run denial-of-service
            tests, or send spam while testing.
          </li>
          <li>
            We won’t take action against anyone researching in good faith within
            these rules.
          </li>
        </ul>
        <p>
          This is a personal project, so there’s no bug bounty, but credit is
          gladly given. The same contact is published in{" "}
          <code>/.well-known/security.txt</code>.
        </p>
      </>
    ),
  },
];

export default function SecurityPage() {
  return (
    <DocPage
      eyebrow="Security model"
      title="How Fragment protects your files"
      lead="Fragment is built so that our server never has what it would need to read your files. Here’s how, what that protects against, and where the limits are."
      updated="27 December 2026"
      sections={sections}
    />
  );
}
