# Deployment

The site runs on Vercel with a PostgreSQL database from Neon. Both have free plans. Vercel's free plan is for personal or non-commercial use, so move to Pro before you use the site to win paid work.

## First launch

1. **Database.** Create a project at https://neon.com in a region near your visitors, such as Singapore or Tokyo if it is offered. Copy the pooled connection string.
2. **Tables and content.** On your machine, with that string in place of `...`:

   ```sh
   DATABASE_URL="..." npm run db:deploy
   DATABASE_URL="..." npm run db:seed
   ```

3. **Settings.** In the Vercel project, add every name from [setup.md](setup.md) for the Production environment. Use the live address for `SITE_URL`.
4. **Admin login.** Create the GitHub OAuth app for the live address, as described in [setup.md](setup.md).
5. **Function region.** Under **Settings > Functions**, choose the region closest to the database.
6. **Deploy.** Merge into `main`. Vercel builds and publishes it.
7. **Statistics.** Turn on **Analytics** in the Vercel project.

Then check the live site: send yourself a message through the form, confirm that both emails arrive, and sign in at `/admin`.

Do step 2 before step 6. The build reads the pages' content from the database and stops if the tables are missing.

## Later changes

- Content: use the admin area. The public pages update on their own.
- Code: push a branch and open a pull request. The checks in `.github/workflows/ci.yml` run on it.
- Database structure: commit the new migration, then run `npm run db:deploy` with the live `DATABASE_URL` before you merge.

Leave `DATABASE_URL` out of Vercel's Preview environment, or give previews their own database. Previews without one show the sample content and cannot touch live messages.

## Your own domain

1. Add the domain under **Settings > Domains** in Vercel and follow its DNS instructions.
2. Change `SITE_URL`, the homepage and the callback address of the GitHub OAuth app.
3. Verify the domain in Resend and switch the email settings.
4. Redeploy.

## Going back

- **Fast:** in Vercel, open **Deployments**, pick the last good one and choose **Instant Rollback**.
- **The previous portfolio:** it is commit `a44a943`. Revert the merge commit in GitHub, or deploy that commit.

## Troubleshooting

| What you see | Likely cause |
| --- | --- |
| The build stops with "table does not exist" | `npm run db:deploy` was not run on that database |
| The build stops with "Invalid environment" or a Zod error | A setting has the wrong form. The message names it |
| `/admin` says it is not set up | One of `DATABASE_URL`, `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ADMIN_GITHUB_ID` is empty |
| GitHub says the redirect address does not match | The callback in the OAuth app is not exactly `<SITE_URL>/api/auth/callback/github` |
| "Only the site owner's GitHub account has access" | `ADMIN_GITHUB_ID` belongs to another account |
| The form says it cannot send | `DATABASE_URL` or `BETTER_AUTH_SECRET` is missing, or the database is down |
| Messages arrive in the admin area but not by email | Open the message to read the reason, fix the email settings, redeploy and choose "Send the unsent emails again" |
| The site shows sample content | `DATABASE_URL` is empty in that environment |
