"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";

const PropertySchema = z.object({
  name: z.string().min(1, "Nom requis"),
  type: z.string().min(1),
  region: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  postalCode: z.string().optional().nullable(),
  yearBuilt: z.coerce.number().int().min(1500).max(new Date().getFullYear()).optional().nullable(),
  heritageStatus: z.string().optional().nullable(),
  capacity: z.coerce.number().int().min(1),
  bedrooms: z.coerce.number().int().min(0),
  bathrooms: z.coerce.number().int().min(0),
  nightlyRate: z.coerce.number().min(0),
  cleaningFee: z.coerce.number().min(0),
  description: z.string().optional().nullable(),
  amenities: z.string().optional().nullable(),
  active: z.coerce.boolean().optional(),
});

function parseFormData(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  return PropertySchema.parse({
    ...raw,
    active: raw.active === "on" || raw.active === "true",
    postalCode: raw.postalCode || null,
    yearBuilt: raw.yearBuilt ? raw.yearBuilt : null,
    heritageStatus: raw.heritageStatus || null,
    description: raw.description || null,
    amenities: raw.amenities || null,
  });
}

export async function createProperty(formData: FormData) {
  const data = parseFormData(formData);
  const created = await db.property.create({ data });
  revalidatePath("/proprietes");
  revalidatePath("/");
  redirect(`/proprietes/${created.id}`);
}

export async function updateProperty(id: string, formData: FormData) {
  const data = parseFormData(formData);
  await db.property.update({ where: { id }, data });
  revalidatePath("/proprietes");
  revalidatePath(`/proprietes/${id}`);
  redirect(`/proprietes/${id}`);
}

export async function deleteProperty(id: string) {
  const bookingCount = await db.booking.count({ where: { propertyId: id } });
  if (bookingCount > 0) {
    await db.property.update({ where: { id }, data: { active: false } });
  } else {
    await db.maintenanceTask.deleteMany({ where: { propertyId: id } });
    await db.inventoryItem.deleteMany({ where: { propertyId: id } });
    await db.property.delete({ where: { id } });
  }
  revalidatePath("/proprietes");
  revalidatePath("/");
  redirect("/proprietes");
}
