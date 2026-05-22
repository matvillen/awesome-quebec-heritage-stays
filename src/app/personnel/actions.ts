"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";

const StaffSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  role: z.string().min(1),
  hourlyRate: z.coerce.number().optional().nullable(),
  notes: z.string().optional().nullable(),
  active: z.coerce.boolean().optional(),
});

function parse(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  return StaffSchema.parse({
    ...raw,
    phone: raw.phone || null,
    hourlyRate: raw.hourlyRate ? raw.hourlyRate : null,
    notes: raw.notes || null,
    active: raw.active === "on" || raw.active === "true",
  });
}

export async function createStaff(formData: FormData) {
  const data = parse(formData);
  await db.staff.create({ data });
  revalidatePath("/personnel");
  redirect("/personnel");
}

export async function updateStaff(id: string, formData: FormData) {
  const data = parse(formData);
  await db.staff.update({ where: { id }, data });
  revalidatePath("/personnel");
  redirect("/personnel");
}

export async function deleteStaff(id: string) {
  await db.staff.delete({ where: { id } });
  revalidatePath("/personnel");
  redirect("/personnel");
}
