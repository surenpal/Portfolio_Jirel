import { signIn } from "@/lib/admin/actions";
import { missingAdminSettings } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const ready = missingAdminSettings.length === 0;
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
    </main>
  );
}
