# Architecture

One Next.js application serves the public site, the contact form and the admin area. It keeps everything in PostgreSQL.

## Where things are

| Path | Holds |
| --- | --- |
| `src/app/[locale]` | Public pages |
| `src/app/admin` | Admin area. Everything under `(private)` needs a login |
| `src/app/media/[id]` | Serves uploaded pictures |
| `src/app/api/auth` | Login endpoints of Better Auth |
| `src/lib/content.ts` | Reads the public content |
| `src/lib/contact` | Contact form rules, saving and email |
| `src/lib/admin` | Admin form rules and actions |
| `src/lib/auth.ts` | Login and the admin check |
| `src/content/sample.ts` | Starting content, used by the seed script |
| `messages` | Interface texts in both languages |
| `prisma` | Schema, migrations and seed |

## Pages

Public pages are generated ahead of time in both languages, so visitors do not wait for the database. Saving in the admin area marks them all for rebuilding, and each is rebuilt on its next visit. They are also refreshed once a day.

If the database fails while a page is being rebuilt, Next.js keeps serving the last good version.

`src/proxy.ts` sends `/` to `/ja`, or to the language a returning visitor chose.

## Contact form

1. The server checks the fields (`schema.ts`).
2. A hidden field and a timing check drop automated senders.
3. Limits apply: 5 messages an hour per IP address, 3 a day per email address and 40 a day in total.
4. The message and two pending emails are saved together.
5. The visitor gets the answer, then the emails go out. Each result is recorded.
6. A failed email can be sent again from the admin area.

The confirmation never repeats the visitor's message. Otherwise anyone could use the form to send their own text to a stranger.

## Database

| Table | Holds |
| --- | --- |
| `Profile` | One row: name, title, texts, contact details and what to show |
| `Project`, `ProjectImage`, `Media` | Projects, their pictures and the uploaded files |
| `Technology` | Skills, linked to projects |
| `CareerEntry` | Work, education and certificates |
| `ContactMessage`, `EmailDelivery` | Messages and the state of their emails |
| `RateLimit` | Counters for the form limits |
| `User`, `Session`, `Account`, `Verification` | Admin login |

Each visitor-facing text has a `Ja` and an `En` column. The admin forms refuse a case study that exists in only one language.

Uploaded pictures are resized, stripped of hidden data and stored in the database. A portfolio has few pictures, and this avoids a second storage service. Move them to object storage if they ever pass a few hundred megabytes.

## Security

- **Admin:** two checks. GitHub accounts other than the owner's are refused at sign-in, and every admin page and action checks the account again.
- **Input:** Zod checks every form on the server. Links must start with `http://` or `https://`.
- **Privacy:** IP and email addresses are stored for limits only as keyed hashes, for at most a day.
- **Browser:** a content security policy, no framing, no content sniffing and strict HTTPS.
- **Uploads:** only pictures that can be decoded are accepted, and they are always re-encoded.

## Endpoints

The site has no public data API. Forms use Next.js server actions. These addresses answer requests directly:

| Address | Method | Purpose |
| --- | --- | --- |
| `/api/auth/*` | GET, POST | GitHub login and sessions. Answers 503 until the login is set up |
| `/media/<id>` | GET | An uploaded picture, or 404 |
| `/sitemap.xml`, `/robots.txt` | GET | Search engines |
