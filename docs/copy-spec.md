# Fragment copy spec

Source of truth for all user-facing text added or changed in the copy pass.
Taken from the design canvas. Use the text exactly, including typographic
apostrophes (’) and quotes. Where a value is computed from code (limits,
sizes, percentages), the spec shows the wording, and the number comes from
`LIMITS` or runtime data, never typed in by hand.

Voice: "we" everywhere.

Contact email: goudarudra23@gmail.com
Source code: https://github.com/rudraprasaaad/file-sharer

---

## 1. Home page

### Hero
- h1: `Send files only your [#link] can open`
  - `[#link]` is the existing accent pill (same element and styling as today's `#link` pill). Keep "your #link" from wrapping apart.
- Subtitle: unchanged (`siteConfig.description`).

### Header nav
- Existing link: How it works → `/#how-it-works`
- New link after it: `Security` → `/security`

### Drop zone hint line
`Up to {maxFilesPerTransfer} files · {maxFileBytes} each · {maxTransferBytes} in total`
- Rendered: `Up to 10 files · 100 MB each · 250 MB in total`
- Numbers from `LIMITS`, sizes through `formatBytes`.

### Upload progress labels
- Phase 1 (preparing or encrypting, whatever the code calls it): `Locking your files…`
- Phase 2 (sending chunks): `Uploading…`
- The send button keeps: `Encrypt and send`

### Share result (done state)
- Heading: `Your link is ready`
- Explainer under the link: `The highlighted part unlocks your files. We never see it, so if the link is lost, nobody can recover it.`
- Copy fails (clipboard write rejected, except an AbortError):
  - Select the link text in its field, so Ctrl+C works.
  - Show this message (role="status") directly under the link row: `Couldn’t copy automatically. The link is selected: press Ctrl+C, or ⌘C on a Mac.`
  - Hide the message again on the next successful copy or on Send more.

### How it works (bento): four tiles
Each tile has: heading, body, then NEW a small detail line in mono, muted, 11px.

1. Heading: `Locked before it leaves your device`
   Body: `Your files are scrambled on your own device before they upload. If anyone changes a single piece along the way, it won’t open.`
   Detail: `AES-256-GCM · 8 MiB chunks · each chunk bound to its place`
2. Heading: `Only your link can unlock it`
   Body: `The key is part of the link you share, and it never reaches us. So we can’t open your files.`
   Detail: `key in the URL #fragment · never sent to a server`
3. Heading: `Gone on time`
   Body: `Pick an hour, a day or a week. Then the link stops working and the files are deleted.`
   Detail: `auto-cleanup · 8-day storage backstop`
4. Heading: `No account, no tracking`
   Body: `Nothing to sign up for. No cookies, no analytics, no ads.`
   Detail: `no third-party scripts on the page that holds your key`

Below the bento grid, left-aligned: an accent text link with a right-arrow icon:
`Read the full security model` → `/security`

### Hero stage (decorative mock)
If the mock file row reads `18.4 MB · 16 chunks · AES-256-GCM`, change it to `18.4 MB · locked in your browser`.

---

## 2. Footer (`siteConfig.footerNav`)

Product
- Send files → `/#send`
- How it works → `/#how-it-works`
- Limits → `/security#limits`

Trust
- Security model → `/security`
- What we can’t see → `/privacy`
- Report a vulnerability → `/security#report`

Project (new column)
- Terms → `/terms`
- Source code → `https://github.com/rudraprasaaad/file-sharer` (external: plain `<a>` with `rel="noopener"`, small up-right arrow icon)

Bottom row: `© {current year} Fragment` and, on the right, `A demo project · open source`, where "open source" links to the GitHub URL.

---

## 3. Receiver (`/t/[id]`)

### Opening card: step list
- `Reading the link`
- `Checking the transfer`
- `Unlocking file names`

### File row while saving
Replace `decrypting chunk {n} of {total}` with one row, space-between:
- left, 12px medium, tabular numbers: `Unlocking… {percent}%`
- right, 11px mono, muted: `piece {n} of {total}`
- Progress bar label (aria-label): `Unlocking {file name}`

### Note under the file list
`Unlocked right here on your device, piece by piece.`

### Side panel
- Panel heading: `Unlocking` (was "Decryption")
- Status text:
  - idle: `Still locked. Press Save and each piece is checked against the key before it’s saved.`
  - working: `{done} of {total} pieces checked. A piece only opens if nothing in it changed.`
  - saved: `All {total} pieces checked and saved. Nothing in this file was changed.`
  - tampered: `Piece {n} failed its check, so unlocking stopped there. Nothing was saved.`

### About this transfer (facts)
- `Unlocked`: `In this tab (AES-256-GCM)` (was "Encryption: AES-256-GCM, in this tab")
- `Key`: `In the link. Never sent to us.`
- Others unchanged.
- Below the facts, plain muted text with no icon or box: `We can’t see these files, so we can’t check them for anything harmful. Only open files from people you trust.`

### Link not available
- Title: `This link isn’t available`
- Text: `It expired, was removed, or never existed. Ask the sender for a new link.`

### Bottom line
`Anyone with this link can open these files. ` + link `How we protect them` → `/security`

Below it, a text button: `Report this transfer`. Shown with the password form, the file list (also while downloading, after saving, and when a file was changed). Hidden while opening, when the link isn’t available, and when it is incomplete.

### Report dialog
- Title: `Report this transfer`
- Text: `We can’t open these files ourselves, so tell us what’s wrong with them.`
- Question: `What’s the problem?` with `Malware or virus`, `Scam or phishing`, `Child abuse`, `Illegal content`, `Copyright`, `Something else`
- No reason picked: `Pick a reason first.`
- Note label: `Anything to add? (optional)` with a counter, `{n}/500`
- Under the note: `Don’t paste the link. It contains the key.`
- Link or key in the note: `That looks like a link or a key. Please remove it. We already know which transfer you’re reporting.`
- Characters that can’t be stored: `Your note has characters we can’t use. Please type it again.`
- Child abuse, in the form and after sending: `Please tell the police too. In India, you can report it at cybercrime.gov.in. Don’t download or share these files.` The link opens https://cybercrime.gov.in in a new tab, so a running download isn’t interrupted.
- What we save: `We save the reason, your note and the transfer’s ID. We don’t save your IP address.`
- Buttons: `Cancel`, `Send report`, and `Sending…` while it’s being sent
- Too many reports: `You’ve sent several reports. Try again in {n} minutes.`
- Not sent: `Your report wasn’t sent. Check your connection and try again.`
- Sent: title `Report sent`, text `We’ll review it. Until then, the files stay available to anyone with the link.`, button `Done`

---

## 4. /security: "Security model"

Page metadata title: `Security model`. Description: `How Fragment protects your files, what that protects against, and where the limits are.`

Eyebrow (mono, accent, uppercase): `SECURITY MODEL`
h1: `How Fragment protects your files`
Lead: `Fragment is built so that our server never has what it would need to read your files. Here’s how, what that protects against, and where the limits are.`
Updated line (muted, small): `Last updated 3 January 2027`

Sidebar "On this page" lists every h2 below, in order, linking to its id.

### The key lives in the link  (id: `key`)
When you send files, your browser creates a random 256-bit key. It never leaves your device except inside the link you share, after the `#`. That part of a link, called the fragment, is never sent to any server by your browser. Our server only ever sees the part before it.

Anyone with the full link can open the files. Anyone without it, including us, can’t.

### What happens to your files  (id: `process`)
Ordered list:
1. Your browser splits each file into 8 MiB chunks.
2. It encrypts every chunk with **AES-256-GCM**, using a fresh random 12-byte nonce for each one.
3. Each chunk is bound to its exact place: which file it belongs to, its position, and whether it’s the last one, using GCM’s authenticated data. A chunk that is swapped, reordered, dropped or taken from another file fails to decrypt, so tampering is caught instead of silently corrupting the file.
4. The file’s name, type and size are encrypted the same way, with the same key.
5. The encrypted chunks go straight from your browser to storage (Cloudflare R2) through short-lived upload links. Your file bytes never pass through our API server.

Paragraph: The receiver’s browser does all of this in reverse. Each chunk is checked and decrypted on their device before anything is saved.

### What the server knows  (id: `server`)
It can see:
- that a transfer exists, when it was created and when it expires
- how many files it holds, and their encrypted sizes
- the password when it’s set or checked, if there is one. Only a hash of it is kept
- your IP address while it handles a request ([see Privacy](/privacy))

It can’t see your files, their names, their types, or the key that opens them.

### About the password  (id: `password`)
The password is an extra lock on the door, not part of the encryption. Our server checks it before handing out download links, so someone who has the link but not the password can’t download the files.

It’s stored only as an Argon2id hash. Each transfer allows 10 attempts every 15 minutes, and every attempt is counted before the password is checked, so guesses from many machines at once can’t slip past the limit.

### What this protects against  (id: `protects`)
- **A breach of our database or storage.** An attacker gets only encrypted chunks and metadata they can’t decrypt.
- **Us.** We can’t read what you send, even if we wanted to or were asked to.
- **Tampering in storage.** Changed or rearranged chunks are detected on the receiver’s device.

### What it doesn’t protect against  (id: `limits-of-model`)
- **Anyone who gets the full link.** If the link leaks, the files leak, unless you also set a password and didn’t share it the same way.
- **Malicious code from us.** Like every encrypted web app, Fragment trusts the JavaScript our server sends to your browser. Changed code could leak the key. The source is public on [GitHub](https://github.com/rudraprasaaad/file-sharer), but your browser can’t prove it is running exactly that code.
- **What isn’t encrypted:** how many files there are, roughly how big they are, when they were sent, and the IP addresses our infrastructure sees.
- **A compromised device** on either end.

### Known limitations  (id: `known`)
- **Password lockout can be abused.** Someone who has the link can keep a transfer locked by guessing wrong on purpose, and the real recipient has to wait. Fixing this would need accounts or CAPTCHAs, which go against what Fragment is.
- **Expiry counts from when you start sending,** not from when the upload finishes.
- **Large downloads in Firefox and Safari** are assembled in memory before saving. Chrome and Edge write straight to disk.
- **Very slow connections:** upload links last 60 minutes. An upload that takes longer has to start again.

### Limits  (id: `limits`)
List. Values MUST come from `LIMITS` / `EXPIRY_OPTIONS` and the rate-limit constants, not typed in:
- Up to 10 files per transfer
- 100 MB per file, 250 MB per transfer
- Links last 1 hour, 1 day or 7 days
- 20 new transfers per hour, per network
- 120 other requests per minute, per network

Paragraph: These keep Fragment free to run as a demo project, and stop any one person from filling the storage.

### Report a vulnerability  (id: `report`)
If you find a security problem, please email [goudarudra23@gmail.com](mailto:goudarudra23@gmail.com). Include what you found, how to reproduce it, and what an attacker could do with it.
- We aim to reply within a week.
- Please don’t access other people’s transfers, run denial-of-service tests, or send spam while testing.
- We won’t take action against anyone researching in good faith within these rules.

This is a personal project, so there’s no bug bounty, but credit is gladly given. The same contact is published in `/.well-known/security.txt`.

---

## 5. /privacy: "What we can’t see"

Metadata title: `What we can’t see`. Description: `Everything Fragment stores, how long it keeps it, and who else is involved.`

Eyebrow: `PRIVACY`
h1: `What we can’t see`
Lead: `Fragment is designed so we can’t see what you send. Here is everything we do see, how long we keep it, and who else is involved.`
Updated: `Last updated 3 January 2027`

### What we can’t see  (id: `cant`)
Your files, their names and their types. They’re encrypted on your device with a key that only exists in your link, and we never receive that key.

### What we store, and for how long  (id: `store`)  (sidebar label: "What we store")
For each transfer, until it expires:
- the encrypted files and their encrypted names, which we can’t read
- how many files there are, and their encrypted sizes
- when the transfer was created and when it expires
- a hash of the password, if you set one
- a counter of recent password attempts

When a transfer expires, its files are deleted automatically, usually within about 5 minutes. Its records are deleted at the same time, or within about 20 minutes if the transfer lasted 1 hour. If a deletion fails it’s retried, and any file left in storage is removed automatically after 8 days at most.

An upload that’s started but never finished is deleted within about an hour and a half.

### Reports  (id: `reports`)
If someone reports a transfer, we save the reason, their note and when it was sent. We don’t save who sent it or their IP address. Reports are deleted with the transfer, or sooner once we’ve dealt with them.

A report never includes the key, so we can’t open the files to check them. Please don’t email us the link either.

### IP addresses  (id: `ip`)
To stop abuse, we count requests per IP address. Those counts live only in our server’s memory, for about an hour. They’re never written to our database, and they disappear when the server restarts.

### Who else is involved  (id: `others`)
- **Railway** runs our server and database. It handles every request, so it sees your IP address.
- **Cloudflare R2** stores the encrypted files. It sees your IP address when you upload or download.

Neither of them can read your files either. They only ever hold encrypted data.

### What we don’t do  (id: `dont`)
- No accounts, so we never have your name or email.
- No cookies, analytics or trackers.
- Fonts are served from our own site, so opening a page doesn’t contact Google or anyone else.

### Questions  (id: `questions`)
Email [goudarudra23@gmail.com](mailto:goudarudra23@gmail.com). How the encryption works is on the [security page](/security).

---

## 6. /terms: "Terms of use"

Metadata title: `Terms of use`. Description: `The short terms for using Fragment, a free demo project.`

Eyebrow: `TERMS`
h1: `Terms of use`
Lead: `Fragment is a personal demo project, offered for free, as it is.`
Updated: `Last updated 3 January 2027`

### Using Fragment  (id: `using`)
- Send only files you have the right to share.
- Don’t use Fragment for anything illegal, including malware, content that exploits anyone, or material you don’t have permission to distribute.
- Don’t try to break, overload or get around the limits of the service.

### What you should know  (id: `know`)
- We can’t see what’s in a transfer, so we can’t check it. You can report a transfer from the page where you open it, and we can delete it.
- Transfers are deleted when they expire, and may be deleted sooner if they break these terms.
- There’s no guarantee the service will be available, or that a transfer will arrive. Don’t use Fragment as the only copy of anything important.
- Fragment may change or shut down at any time.
- To the extent the law allows, Fragment is provided without warranties, and we’re not liable for any loss from using it.

### Contact  (id: `contact`)
Email [goudarudra23@gmail.com](mailto:goudarudra23@gmail.com).

---

## 7. /.well-known/security.txt

Plain text (`text/plain; charset=utf-8`):

```
Contact: mailto:goudarudra23@gmail.com
Expires: 2027-12-01T00:00:00.000Z
Preferred-Languages: en
Policy: {origin}/security#report
Canonical: {origin}/.well-known/security.txt
```

`{origin}` is the site's own origin, taken from the request.

---

## 8. Doc page layout (shared by /security, /privacy, /terms)

- Page shell: SiteHeader (with the default link), main, SiteFooter.
- Main: max-width container, a wrapping row:
  - left: "On this page" nav, about 200–240px wide, label `On this page` (12px, semibold, muted), then one link per h2 (14px, muted, 8px×12px padding, rounded). Sits beside the article from 880px wide and stays 24px from the top while scrolling. A 6px accent dot slides to the current section, and its link is dark with `aria-current`. Stacks above the article on narrower screens, without the dot, and scrolls away.
  - right: article, max-width 720px, vertical stack with 18px gap.
- Eyebrow: mono 12px, accent colour, letter-spacing .04em.
- h1: 36–48px responsive, bold, tight tracking (match the site's display style).
- Lead: 18px, line-height 1.6, muted.
- Updated line: 13px muted.
- h2: 24px bold, 28px top margin, `scroll-margin-top` so anchors don't hide under nothing.
- Body text: 16px, line-height 1.7. Lists: 22px indent, 8px gap.
- Inline code: mono 0.88em, placeholder background, small radius.
- Links in prose: accent colour, underlined (offset 3px).

## 9. Not found and error pages

No copy changes. Already built. The design confirms: same card as the receiver's status cards, with header and footer.
