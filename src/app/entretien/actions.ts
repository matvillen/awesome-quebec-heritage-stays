"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";

const TaskSchema = z.object({
  propertyId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  priority: z.string().min(1),
  status: z.string().min(1),
  category: z.string().min(1),
  assignedTo: z.string().optional().nullable(),
  estimatedCost: z.coerce.number().optional().nullable(),
  scheduledFor: z.string().optional().nullable(),
});

function parse(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  return TaskSchema.parse({
    ...raw,
    description: raw.description || null,
    assignedTo: raw.assignedTo || null,
    estimatedCost: raw.estimatedCost ? raw.estimatedCost : null,
    scheduledFor: raw.scheduledFor || null,
  });
}

export async function createTask(formData: FormData) {
  const data = parse(formData);
  await db.maintenanceTask.create({
    data: {
      ...data,
      estimatedCost: data.estimatedCost ?? null,
      scheduledFor: data.scheduledFor ? new Date(data.scheduledFor) : null,
    },
  });
  revalidatePath("/entretien");
  revalidatePath("/");
  redirect("/entretien");
}

export async function updateTaskStatus(id: string, formData: FormData) {
  const status = formData.get("status")?.toString();
  const actualCostRaw = formData.get("actualCost")?.toString();
  if (!status) throw new Error("Statut requis");

  await db.maintenanceTask.update({
    where: { id },
    data: {
      status,
      completedAt: status === "terminée" ? new Date() : null,
      actualCost: actualCostRaw ? Number(actualCostRaw) : undefined,
    },
  });
  revalidatePath("/entretien");
  revalidatePath("/");
}

export async function deleteTask(id: string) {
  await db.maintenanceTask.delete({ where: { id } });
  revalidatePath("/entretien");
  revalidatePath("/");
  redirect("/entretien");
}
