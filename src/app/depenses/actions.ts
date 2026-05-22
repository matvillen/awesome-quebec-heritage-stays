"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { nextExpenseReference } from "@/lib/ids";

const ExpenseSchema = z.object({
  supplierId: z.string().min(1),
  propertyId: z.string().optional().nullable(),
  category: z.string().min(1),
  description: z.string().min(1),
  amount: z.coerce.number().min(0),
  taxes: z.coerce.number().min(0),
  incurredAt: z.string().min(1),
});

export async function createExpense(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parsed = ExpenseSchema.parse({
    ...raw,
    propertyId: raw.propertyId || null,
  });
  const total = +(parsed.amount + parsed.taxes).toFixed(2);
  const reference = await nextExpenseReference();

  await db.expense.create({
    data: {
      reference,
      supplierId: parsed.supplierId,
      propertyId: parsed.propertyId ?? null,
      category: parsed.category,
      description: parsed.description,
      amount: parsed.amount,
      taxes: parsed.taxes,
      total,
      incurredAt: new Date(parsed.incurredAt),
    },
  });

  revalidatePath("/depenses");
  revalidatePath("/");
  redirect("/depenses");
}

export async function markExpensePaid(id: string) {
  await db.expense.update({
    where: { id },
    data: { status: "payée", paidAt: new Date() },
  });
  revalidatePath("/depenses");
  revalidatePath("/");
}

export async function deleteExpense(id: string) {
  await db.expense.delete({ where: { id } });
  revalidatePath("/depenses");
  revalidatePath("/");
  redirect("/depenses");
}
