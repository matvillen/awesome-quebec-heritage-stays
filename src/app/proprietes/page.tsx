import Link from "next/link";
import { db } from "@/lib/db";
import { formatCAD } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function PropertiesPage() {
  const properties = await db.property.findMany({
    orderBy: [{ active: "desc" }, { name: "asc" }],
    include: {
      _count: { select: { bookings: true, maintenanceTasks: true } },
    },
  });

  return (
    <div>
      <PageHeader
        title="Propriétés"
        description={`${properties.length} propriétés au portefeuille`}
        action={{ href: "/proprietes/nouvelle", label: "+ Nouvelle propriété" }}
      />

      {properties.length === 0 ? (
        <EmptyState title="Aucune propriété" description="Commencez par ajouter votre première propriété patrimoniale." action={{ href: "/proprietes/nouvelle", label: "Ajouter une propriété" }} />
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Type</th>
                <th>Région</th>
                <th>Capacité</th>
                <th>Tarif / nuit</th>
                <th>Réservations</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/proprietes/${p.id}`} className="font-medium text-forest-700 hover:underline">{p.name}</Link>
                    <div className="text-xs text-parchment-600">{p.city}{p.yearBuilt ? ` · ${p.yearBuilt}` : ""}</div>
                  </td>
                  <td>{p.type}</td>
                  <td className="text-parchment-700">{p.region}</td>
                  <td>{p.capacity} pers. · {p.bedrooms} ch.</td>
                  <td className="font-medium">{formatCAD(p.nightlyRate)}</td>
                  <td className="text-parchment-700">{p._count.bookings}</td>
                  <td>
                    {p.active ? <Badge tone="green">Active</Badge> : <Badge tone="gray">Inactive</Badge>}
                    {p.heritageStatus && p.heritageStatus !== "Aucun" && (
                      <Badge tone="purple"><span className="ml-1">{p.heritageStatus}</span></Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
