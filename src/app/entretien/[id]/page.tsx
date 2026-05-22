import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatCAD, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { MaintenanceStatusBadge, PriorityBadge, Badge } from "@/components/Badge";
import { updateTaskStatus, deleteTask } from "../actions";

export const dynamic = "force-dynamic";

export default async function TaskDetailPage({ params }: { params: { id: string } }) {
  const task = await db.maintenanceTask.findUnique({
    where: { id: params.id },
    include: { property: true },
  });
  if (!task) notFound();

  const update = updateTaskStatus.bind(null, task.id);
  const remove = deleteTask.bind(null, task.id);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={task.title}
        description={`${task.category} · ${task.property.name}`}
        action={<form action={remove}><button className="btn-danger">Supprimer</button></form>}
      />

      <div className="card mb-6">
        <div className="card-header">
          <div className="card-title">Détails</div>
          <div className="flex gap-2">
            <PriorityBadge priority={task.priority} />
            <MaintenanceStatusBadge status={task.status} />
          </div>
        </div>
        <div className="card-body grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-parchment-600 text-xs uppercase tracking-wide">Propriété</dt>
            <dd className="font-medium mt-0.5"><Link href={`/proprietes/${task.property.id}`} className="text-forest-700 hover:underline">{task.property.name}</Link></dd>
          </div>
          <div>
            <dt className="text-parchment-600 text-xs uppercase tracking-wide">Catégorie</dt>
            <dd className="font-medium mt-0.5"><Badge tone="blue">{task.category}</Badge></dd>
          </div>
          <div>
            <dt className="text-parchment-600 text-xs uppercase tracking-wide">Date prévue</dt>
            <dd className="font-medium mt-0.5">{task.scheduledFor ? formatDate(task.scheduledFor) : "—"}</dd>
          </div>
          <div>
            <dt className="text-parchment-600 text-xs uppercase tracking-wide">Assignée à</dt>
            <dd className="font-medium mt-0.5">{task.assignedTo ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-parchment-600 text-xs uppercase tracking-wide">Coût estimé</dt>
            <dd className="font-medium mt-0.5">{task.estimatedCost ? formatCAD(task.estimatedCost) : "—"}</dd>
          </div>
          <div>
            <dt className="text-parchment-600 text-xs uppercase tracking-wide">Coût réel</dt>
            <dd className="font-medium mt-0.5">{task.actualCost ? formatCAD(task.actualCost) : "—"}</dd>
          </div>
          {task.description && (
            <div className="col-span-2 pt-3 border-t border-parchment-100">
              <dt className="text-parchment-600 text-xs uppercase tracking-wide">Description</dt>
              <dd className="mt-1 whitespace-pre-line">{task.description}</dd>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">Mettre à jour</div></div>
        <div className="card-body">
          <form action={update} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="field-label">Statut</label>
              <select name="status" defaultValue={task.status} className="field-input">
                <option value="à faire">À faire</option>
                <option value="en cours">En cours</option>
                <option value="terminée">Terminée</option>
                <option value="reportée">Reportée</option>
              </select>
            </div>
            <div>
              <label className="field-label">Coût réel (CAD)</label>
              <input name="actualCost" type="number" min={0} step="0.01" defaultValue={task.actualCost ?? ""} className="field-input" />
            </div>
            <button type="submit" className="btn-primary">Mettre à jour</button>
          </form>
        </div>
      </div>
    </div>
  );
}
