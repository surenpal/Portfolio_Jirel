# Deployment

The site runs on Vercel with a PostgreSQL database from Neon. Both have free plans. Vercel's free plan is for personal or non-commercial use, so move to Pro before you use the site to win paid work.

## First launch

1. **Database.** In the Vercel project, open **Storage**, add **Neon** and connect it to **Production** and **Preview**, with preview branching off and Neon's own Auth off. Leave **Connection Name** empty: Vercel would put it in front of `DATABASE_URL`, and the site would not find the address. Choose Singapore, the closest region to Japan. Vercel then sets `DATABASE_URL` itself.
2. **Tables and content.** Nothing to run. Every Vercel build creates missing tables, and fills in the starting content if the database is empty. It never changes existing content.
3. **Settings.** In the Vercel project, add every name from [setup.md](setup.md) except the two database addresses. Set `SITE_URL` to the live address for Production only.
4. **Admin login.** Create the GitHub OAuth app, as described in [setup.md](setup.md). It has one callback address, so point it at the preview to test, then at the live address, or create one app for each.
5. **Function region.** `vercel.json` runs the functions in Singapore (`sin1`), next to the database. Change it if the database is elsewhere.
6. **Deploy.** Merge into `main`. Vercel builds and publishes it.
7. **Statistics.** Turn on **Analytics** in the Vercel project.

Then check the live site: send yourself a message through the form, confirm that both emails arrive, and sign in at `/admin`.

To test everything before step 6, redeploy the preview after steps 1 to 4 and use the form and `/admin` on its branch address. The preview and the live site share the database, so delete your test messages afterwards.

## Later changes

- Content: use the admin area. The public pages update on their own.
- Code: push a branch and open a pull request. The checks in `.github/workflows/ci.yml` run on it.
- Database structure: commit the new migration. The Vercel build applies it.

After the launch, disconnect the database from the Preview environment. Otherwise a preview build would apply its migrations to the live database. Previews without a database show the sample content and cannot touch live messages.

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
| The build stops with "table does not exist" | The build command in Vercel was overridden. It must be `npm run build:vercel` |
| The build stops with "Invalid environment" or a Zod error | A setting has the wrong form. The message names it |
| `/admin` says it is not set up | One of `DATABASE_URL`, `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ADMIN_GITHUB_ID` is empty |
| GitHub says the redirect address does not match | The callback in the OAuth app is not exactly `<SITE_URL>/api/auth/callback/github` |
| "Only the site owner's GitHub account has access" | `ADMIN_GITHUB_ID` belongs to another account |
| The form says it cannot send | `DATABASE_URL` or `BETTER_AUTH_SECRET` is missing, or the database is down |
| Messages arrive in the admin area but not by email | Open the message to read the reason, fix the email settings, redeploy and choose "Send the unsent emails again" |
| The site shows sample content | `DATABASE_URL` is empty in that environment. The build log says so, and `/admin/login` on a preview shows the database status |
