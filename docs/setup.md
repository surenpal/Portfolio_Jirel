# Setup

Copy `.env.example` to `.env` for local work. On Vercel, enter the same names under **Settings > Environment Variables**. Never commit real values.

## Settings

| Name | Needed for | Value |
| --- | --- | --- |
| `SITE_URL` | Links in emails, search metadata, login | The site address without a trailing slash. Vercel previews use their branch address when it is empty |
| `DATABASE_URL` | Contact form, admin area | PostgreSQL connection string. Connecting Neon in Vercel sets it |
| `DATABASE_URL_UNPOOLED` | Migrations, optional | Direct connection string. Connecting Neon in Vercel sets it |
| `BETTER_AUTH_SECRET` | Contact form, admin area | At least 32 characters: `openssl rand -base64 32` |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Admin area | From your GitHub OAuth app |
| `ADMIN_GITHUB_ID` | Admin area | Your numeric GitHub id. For `surenpal` it is `147901066` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Email | See below |
| `MAIL_FROM` | Email | Sender address |
| `CONTACT_NOTIFY_EMAIL` | Email | Where messages go. Empty means the address in the profile |

## Admin login

1. Open [GitHub > Settings > Developer settings > OAuth Apps](https://github.com/settings/developers) and choose **New OAuth App**.
2. Set the homepage to your `SITE_URL`.
3. Set the callback address to `<SITE_URL>/api/auth/callback/github`.
4. Create a client secret, then copy the id and the secret into the settings.
5. Open `/admin` and sign in.

A GitHub OAuth app has one callback address, so create one app for local work and another for the live site.

To find the numeric id of any GitHub account, open `https://api.github.com/users/<name>` and read `id`.

## Email with Gmail (free, no domain needed)

1. Turn on 2-Step Verification for the Google account.
2. Create an app password at https://myaccount.google.com/apppasswords.
3. Fill in the settings:

```sh
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="465"
SMTP_USER="you@gmail.com"
SMTP_PASSWORD="the app password"
MAIL_FROM="you@gmail.com"
```

## Email with Resend (once you own a domain)

Verify the domain in Resend, create an API key, then change only the settings:

```sh
SMTP_HOST="smtp.resend.com"
SMTP_PORT="465"
SMTP_USER="resend"
SMTP_PASSWORD="the API key"
MAIL_FROM="hello@your-domain"
```

## Tests

The browser tests need a second database whose name ends in `_test`. They empty it on every run.

```sh
npm run db:up
docker compose exec db createdb -U portfolio portfolio_test   # once
npx playwright install chromium                                # once
npm run test:e2e
```

Emails in the tests go to a small mail server that the tests start themselves. Nothing leaves your machine.

## Changing the content

Use the admin area. Three things are files instead:

- `public/images/profile.webp`: the photo
- `public/resume.pdf`: the résumé that visitors download on the profile page. This copy names the industry instead of the employers. To hide the button, untick "Offer the résumé PDF" under **Profile** in the admin area
- `messages/ja.json` and `messages/en.json`: headlines, buttons and other fixed texts

The share images `public/images/og-ja.png` and `og-en.png` contain the headline and the job title. Replace them if either changes.
