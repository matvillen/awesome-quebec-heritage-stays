"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";

const GuestSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email("Courriel invalide"),
  phone: z.string().optional().nullable(),
  language: z.string().default("fr"),
  city: z.string().optional().nullable(),
  province: z.string().optional().nullable(),
  country: z.string().default("Canada"),
  notes: z.string().optional().nullable(),
  vip: z.coerce.boolean().optional(),
});

function parse(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  return GuestSchema.parse({
    ...raw,
    phone: raw.phone || null,
    city: raw.city || null,
    province: raw.province || null,
    notes: raw.notes || null,
    vip: raw.vip === "on" || raw.vip === "true",
  });
}

export async function createGuest(formData: FormData) {
  const data = parse(formData);
  const created = await db.guest.create({ data });
  revalidatePath("/clients");
  redirect(`/clients/${created.id}`);
}

export async function updateGuest(id: string, formData: FormData) {
  const data = parse(formData);
  await db.guest.update({ where: { id }, data });
  revalidatePath("/clients");
  revalidatePath(`/clients/${id}`);
  redirect(`/clients/${id}`);
}

export async function deleteGuest(id: string) {
  const bookingCount = await db.booking.count({ where: { guestId: id } });
  if (bookingCount > 0) {
    throw new Error("Impossible de supprimer : ce client possède des réservations.");
  }
  await db.guest.delete({ where: { id } });
  revalidatePath("/clients");
  redirect("/clients");
}
