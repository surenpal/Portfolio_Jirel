# Surendra Jirel's portfolio

A portfolio in Japanese and English with a database, a contact form that sends email, and a private admin area.

Live site: https://sp-dream-developer.vercel.app

## What it does

- Public pages at `/ja` and `/en`: home, projects, case studies, about, contact and privacy. Japanese is the default.
- A contact form that stores each message first, then emails the owner and the visitor.
- An admin area at `/admin` for projects, pictures, profile, skills, career and messages. One GitHub account can enter.
- Light and dark themes, search metadata in both languages, a sitemap and share images.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, next-intl, PostgreSQL, Prisma 7, Better Auth, Zod and Nodemailer. Tested with Vitest and Playwright.

## Start it on your machine

You need Node.js 22.12 or newer, and Docker for the database.

```sh
npm install
cp .env.example .env
npm run db:up        # starts PostgreSQL in Docker
npm run db:deploy    # creates the tables
npm run db:seed      # adds the starting content
npm run dev          # http://localhost:3000
```

To look at the pages only, leave `DATABASE_URL` empty in `.env` and skip the three `db:` commands. The site then shows the sample content from `src/content/sample.ts`, and the contact form and admin area are off.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build`, `npm start` | Builds and runs the production version |
| `npm run typecheck`, `npm run lint` | Checks types and code style |
| `npm test` | Runs the unit tests |
| `npm run test:e2e` | Runs the browser tests against a separate `portfolio_test` database |
| `npm run db:migrate` | Creates a migration after a change to `prisma/schema.prisma` |
| `npm run db:deploy` | Applies the migrations |
| `npm run db:seed` | Adds the starting content to an empty database |

## Guides

- [Setup](docs/setup.md): every setting, email, the admin login and the tests
- [Deployment](docs/deployment.md): going live, rolling back and troubleshooting
- [Architecture](docs/architecture.md): how the parts fit, the database and security

The previous version of this site is commit `a44a943`.
