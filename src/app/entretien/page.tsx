import Link from "next/link";
import { db } from "@/lib/db";
import { formatCAD, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { MaintenanceStatusBadge, PriorityBadge, Badge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function MaintenancePage({ searchParams }: { searchParams: { status?: string } }) {
  const where = searchParams.status ? { status: searchParams.status } : {};
  const tasks = await db.maintenanceTask.findMany({
    where,
    include: { property: true },
    orderBy: [{ status: "asc" }, { priority: "asc" }, { scheduledFor: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Entretien"
        description={`${tasks.length} tâche${tasks.length > 1 ? "s" : ""}`}
        action={{ href: "/entretien/nouvelle", label: "+ Nouvelle tâche" }}
      />

      <div className="flex flex-wrap gap-2 mb-4">
        <Link href="/entretien" className={`btn ${!searchParams.status ? "btn-primary" : "btn-secondary"}`}>Toutes</Link>
        {["à faire", "en cours", "terminée", "reportée"].map((s) => (
          <Link key={s} href={`/entretien?status=${encodeURIComponent(s)}`} className={`btn ${searchParams.status === s ? "btn-primary" : "btn-secondary"}`}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </Link>
        ))}
      </div>

      {tasks.length === 0 ? (
        <EmptyState title="Aucune tâche d'entretien" action={{ href: "/entretien/nouvelle", label: "Créer une tâche" }} />
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Tâche</th>
                <th>Propriété</th>
                <th>Catégorie</th>
                <th>Prévue</th>
                <th>Coût estimé / réel</th>
                <th>Priorité</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td>
                    <Link href={`/entretien/${t.id}`} className="font-medium text-forest-700 hover:underline">{t.title}</Link>
                    {t.assignedTo && <div className="text-xs text-parchment-500">Assignée à : {t.assignedTo}</div>}
                  </td>
                  <td className="text-parchment-700">{t.property.name}</td>
                  <td><Badge tone="blue">{t.category}</Badge></td>
                  <td className="text-parchment-700 text-xs">{t.scheduledFor ? formatDate(t.scheduledFor) : "—"}</td>
                  <td className="text-parchment-700 text-xs">
                    {t.estimatedCost ? formatCAD(t.estimatedCost) : "—"}
                    {t.actualCost && <div className="text-parchment-900 font-medium">Réel : {formatCAD(t.actualCost)}</div>}
                  </td>
                  <td><PriorityBadge priority={t.priority} /></td>
                  <td><MaintenanceStatusBadge status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
