"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export async function markInvoicePaid(id: string, formData: FormData) {
  const method = formData.get("paymentMethod")?.toString() || "carte";
  const invoice = await db.invoice.findUnique({ where: { id } });
  if (!invoice) throw new Error("Facture introuvable");

  await db.invoice.update({
    where: { id },
    data: {
      status: "payée",
      paidAmount: invoice.total,
      paidAt: new Date(),
      paymentMethod: method,
    },
  });
  revalidatePath("/factures");
  revalidatePath(`/factures/${id}`);
  revalidatePath("/");
}

export async function markInvoiceSent(id: string) {
  await db.invoice.update({ where: { id }, data: { status: "envoyée" } });
  revalidatePath("/factures");
  revalidatePath(`/factures/${id}`);
}

export async function cancelInvoice(id: string) {
  await db.invoice.update({ where: { id }, data: { status: "annulée" } });
  revalidatePath("/factures");
  revalidatePath(`/factures/${id}`);
  redirect("/factures");
}
