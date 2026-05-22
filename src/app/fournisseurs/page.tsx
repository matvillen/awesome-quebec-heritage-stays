import Link from "next/link";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function SuppliersPage() {
  const suppliers = await db.supplier.findMany({
    orderBy: [{ active: "desc" }, { name: "asc" }],
    include: { _count: { select: { expenses: true } } },
  });

  return (
    <div>
      <PageHeader
        title="Fournisseurs"
        description={`${suppliers.length} fournisseur${suppliers.length > 1 ? "s" : ""}`}
        action={{ href: "/fournisseurs/nouveau", label: "+ Nouveau fournisseur" }}
      />

      {suppliers.length === 0 ? (
        <EmptyState title="Aucun fournisseur" action={{ href: "/fournisseurs/nouveau", label: "Ajouter" }} />
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr><th>Nom</th><th>Catégorie</th><th>Contact</th><th>Téléphone</th><th>Ville</th><th>Dépenses</th><th></th></tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s.id}>
                  <td><Link href={`/fournisseurs/${s.id}/modifier`} className="font-medium text-forest-700 hover:underline">{s.name}</Link></td>
                  <td><Badge tone="blue">{s.category}</Badge></td>
                  <td className="text-parchment-700">{s.contactName ?? "—"}{s.email ? ` · ${s.email}` : ""}</td>
                  <td className="text-parchment-700">{s.phone ?? "—"}</td>
                  <td className="text-parchment-700">{s.city ?? "—"}</td>
                  <td>{s._count.expenses}</td>
                  <td>{!s.active && <Badge tone="gray">Inactif</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
