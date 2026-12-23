import { signIn } from "@/lib/admin/actions";
import { missingAdminSettings } from "@/lib/auth";
import { db, hasDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Says in one line whether the database answers and holds content. The cause of an error goes to the log. */
async function databaseStatus(): Promise<string> {
  if (!hasDatabase) return "no address (DATABASE_URL is empty)";
  try {
    return (await db().profile.count()) > 0 ? "ready" : "connected, but without content";
  } catch (error) {
    console.error("Database check failed", error);
    return "address found, but the tables cannot be read";
  }
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const ready = missingAdminSettings.length === 0;
  // Setup details help on previews and local work. The live site keeps them to itself.
  const showDetails = !ready && process.env.VERCEL_ENV !== "production";
  return (
    <main className="shell grid min-h-dvh max-w-[34rem] content-center gap-6 py-16">
      <h1 className="text-section">Portfolio admin</h1>
      {error && (
        <p role="alert" className="border-l-4 border-danger pl-4 text-danger">
          That sign-in did not work. Only the site owner’s GitHub account has access.
        </p>
      )}
      {ready ? (
        <form action={signIn}>
          <button type="submit" className="button cursor-pointer">
            Sign in with GitHub
          </button>
        </form>
      ) : (
        <p>The admin area is not set up yet. The steps are in docs/setup.md of the repository.</p>
      )}
      {showDetails && (
        <dl className="grid gap-4 border-t border-line pt-6">
          <div>
            <dt className="font-bold">Database</dt>
            <dd>{await databaseStatus()}</dd>
          </div>
          <div>
            <dt className="font-bold">Settings still missing</dt>
            <dd className="break-words">{missingAdminSettings.join(", ")}</dd>
          </div>
        </dl>
      )}
    </main>
  );
}
