"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";

const SupplierSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  contactName: z.string().optional().nullable(),
  email: z.string().email().or(z.literal("")).optional().nullable(),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  active: z.coerce.boolean().optional(),
});

function parse(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  return SupplierSchema.parse({
    ...raw,
    active: raw.active === "on" || raw.active === "true",
    contactName: raw.contactName || null,
    email: raw.email || null,
    phone: raw.phone || null,
    address: raw.address || null,
    city: raw.city || null,
    notes: raw.notes || null,
  });
}

export async function createSupplier(formData: FormData) {
  const data = parse(formData);
  await db.supplier.create({ data: { ...data, email: data.email || null } });
  revalidatePath("/fournisseurs");
  redirect("/fournisseurs");
}

export async function updateSupplier(id: string, formData: FormData) {
  const data = parse(formData);
  await db.supplier.update({ where: { id }, data: { ...data, email: data.email || null } });
  revalidatePath("/fournisseurs");
  redirect("/fournisseurs");
}

export async function deleteSupplier(id: string) {
  const count = await db.expense.count({ where: { supplierId: id } });
  if (count > 0) {
    await db.supplier.update({ where: { id }, data: { active: false } });
  } else {
    await db.supplier.delete({ where: { id } });
  }
  revalidatePath("/fournisseurs");
  redirect("/fournisseurs");
}
