"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";

const ItemSchema = z.object({
  propertyId: z.string().optional().nullable(),
  name: z.string().min(1),
  category: z.string().min(1),
  quantity: z.coerce.number().int().min(0),
  reorderAt: z.coerce.number().int().min(0),
  unitCost: z.coerce.number().optional().nullable(),
  location: z.string().optional().nullable(),
});

function parse(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  return ItemSchema.parse({
    ...raw,
    propertyId: raw.propertyId || null,
    unitCost: raw.unitCost ? raw.unitCost : null,
    location: raw.location || null,
  });
}

export async function createItem(formData: FormData) {
  const data = parse(formData);
  await db.inventoryItem.create({ data: { ...data, unitCost: data.unitCost ?? null } });
  revalidatePath("/inventaire");
  revalidatePath("/");
  redirect("/inventaire");
}

export async function adjustQuantity(id: string, formData: FormData) {
  const delta = Number(formData.get("delta") ?? 0);
  if (!Number.isFinite(delta)) throw new Error("Quantité invalide");
  const item = await db.inventoryItem.findUnique({ where: { id } });
  if (!item) throw new Error("Article introuvable");
  const newQty = Math.max(0, item.quantity + delta);
  await db.inventoryItem.update({ where: { id }, data: { quantity: newQty } });
  revalidatePath("/inventaire");
  revalidatePath("/");
}

export async function deleteItem(id: string) {
  await db.inventoryItem.delete({ where: { id } });
  revalidatePath("/inventaire");
  revalidatePath("/");
}
