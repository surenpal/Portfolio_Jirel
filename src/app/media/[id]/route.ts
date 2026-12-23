import { db, hasDatabase } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const media = hasDatabase ? await db().media.findUnique({ where: { id } }) : null;
  if (!media) return new Response("Not found", { status: 404 });
  return new Response(media.data, {
    headers: {
      "Content-Type": media.mimeType,
      // An upload never changes; a new picture gets a new id.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
