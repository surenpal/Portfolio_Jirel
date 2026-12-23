"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { Prisma } from "@/generated/prisma/client";
import { MessageStatus } from "@/generated/prisma/enums";
import { auth, missingAdminSettings, requireAdmin } from "../auth";
import { deliverEmails } from "../contact/email";
import { db } from "../db";
import { type FormState, parseForm } from "./form";
import { careerSchema, imageTextSchema, profileSchema, projectSchema, technologySchema } from "./schemas";

// Every export here can be called from outside, so each one checks the login first.

const saved: FormState = { status: "saved", message: "Saved. The site is up to date." };

/** Rebuilds every public page the next time it is opened. */
const refreshSite = () => revalidatePath("/", "layout");

const idOf = (form: FormData) => String(form.get("id") ?? "");

const isDuplicate = (cause: unknown) => cause instanceof Prisma.PrismaClientKnownRequestError && cause.code === "P2002";

export async function signIn() {
  if (missingAdminSettings.length > 0) redirect("/admin/login");
  const { url } = await auth().api.signInSocial({
    body: { provider: "github", callbackURL: "/admin", errorCallbackURL: "/admin/login" },
    headers: await headers(),
  });
  redirect(url ?? "/admin/login");
}

export async function signOut() {
  await requireAdmin();
  await auth().api.signOut({ headers: await headers() });
  redirect("/admin/login");
}

export async function saveProfile(_state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseForm(profileSchema, form);
  if (!parsed.ok) return parsed.state;
  await db().profile.upsert({ where: { id: 1 }, create: { id: 1, ...parsed.data }, update: parsed.data });
  refreshSite();
  return saved;
}

export async function saveProject(_state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseForm(projectSchema, form);
  if (!parsed.ok) return parsed.state;
  const technologies = form.getAll("technologies").map((id) => ({ id: String(id) }));
  const id = idOf(form);
  let createdId = "";
  try {
    if (id) {
      await db().project.update({ where: { id }, data: { ...parsed.data, technologies: { set: technologies } } });
    } else {
      const created = await db().project.create({ data: { ...parsed.data, technologies: { connect: technologies } } });
      createdId = created.id;
    }
  } catch (cause) {
    if (!isDuplicate(cause)) throw cause;
    return { status: "error", message: "Not saved. Check the marked fields.", fields: { slug: "Another project uses this address" } };
  }
  refreshSite();
  if (createdId) redirect(`/admin/projects/${createdId}`);
  return saved;
}

export async function deleteProject(form: FormData) {
  await requireAdmin();
  const id = idOf(form);
  await db().$transaction([
    db().media.deleteMany({ where: { image: { projectId: id } } }),
    db().project.deleteMany({ where: { id } }),
  ]);
  refreshSite();
  redirect("/admin/projects");
}

const MAX_UPLOAD = 4 * 1024 * 1024;

export async function addProjectImage(_state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseForm(imageTextSchema, form);
  if (!parsed.ok) return parsed.state;
  const projectId = idOf(form);
  const file = form.get("file");
  const reject = (message: string): FormState => ({ status: "error", message: "Not saved. Check the marked fields.", fields: { file: message } });
  if (!(file instanceof File) || file.size === 0) return reject("Choose a picture");
  if (file.size > MAX_UPLOAD) return reject("Choose a picture smaller than 4 MB");

  let picture;
  try {
    // Re-encoding also removes hidden data such as the place a photo was taken.
    picture = await sharp(await file.arrayBuffer(), { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: 2000, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    return reject("This file is not a picture the site can read");
  }

  const { data, info } = picture;
  await db().$transaction(async (tx) => {
    const media = await tx.media.create({ data: { data: new Uint8Array(data), mimeType: "image/webp" } });
    const sortOrder = await tx.projectImage.count({ where: { projectId } });
    await tx.projectImage.create({
      data: { projectId, mediaId: media.id, src: `/media/${media.id}`, width: info.width, height: info.height, sortOrder, ...parsed.data },
    });
  });
  refreshSite();
  return { status: "saved", message: "Picture added." };
}

export async function deleteProjectImage(form: FormData) {
  await requireAdmin();
  const image = await db().projectImage.findUnique({ where: { id: idOf(form) } });
  if (!image) return;
  await db().projectImage.delete({ where: { id: image.id } });
  if (image.mediaId) await db().media.delete({ where: { id: image.mediaId } });
  refreshSite();
}

/** Puts a picture first, which makes it the cover. */
export async function makeCoverImage(form: FormData) {
  await requireAdmin();
  const id = idOf(form);
  const image = await db().projectImage.findUnique({ where: { id } });
  if (!image) return;
  const siblings = await db().projectImage.findMany({ where: { projectId: image.projectId }, orderBy: { sortOrder: "asc" } });
  const ordered = [image, ...siblings.filter((item) => item.id !== id)];
  await db().$transaction(ordered.map((item, sortOrder) => db().projectImage.update({ where: { id: item.id }, data: { sortOrder } })));
  refreshSite();
}

export async function saveTechnology(_state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseForm(technologySchema, form);
  if (!parsed.ok) return parsed.state;
  const id = idOf(form);
  try {
    if (id) await db().technology.update({ where: { id }, data: parsed.data });
    else await db().technology.create({ data: parsed.data });
  } catch (cause) {
    if (!isDuplicate(cause)) throw cause;
    return { status: "error", message: "Not saved.", fields: { name: "This skill already exists" } };
  }
  refreshSite();
  return saved;
}

export async function deleteTechnology(form: FormData) {
  await requireAdmin();
  await db().technology.deleteMany({ where: { id: idOf(form) } });
  refreshSite();
}

export async function saveCareerEntry(_state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseForm(careerSchema, form);
  if (!parsed.ok) return parsed.state;
  const id = idOf(form);
  if (id) await db().careerEntry.update({ where: { id }, data: parsed.data });
  else await db().careerEntry.create({ data: parsed.data });
  refreshSite();
  return saved;
}

export async function deleteCareerEntry(form: FormData) {
  await requireAdmin();
  await db().careerEntry.deleteMany({ where: { id: idOf(form) } });
  refreshSite();
}

export async function setMessageStatus(form: FormData) {
  await requireAdmin();
  const status = String(form.get("status"));
  if (!(status in MessageStatus)) return;
  await db().contactMessage.update({ where: { id: idOf(form) }, data: { status: status as MessageStatus } });
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(form: FormData) {
  await requireAdmin();
  await db().contactMessage.deleteMany({ where: { id: idOf(form) } });
  redirect("/admin/messages");
}

export async function resendEmails(form: FormData) {
  await requireAdmin();
  const id = idOf(form);
  await deliverEmails(id);
  revalidatePath(`/admin/messages/${id}`);
}
