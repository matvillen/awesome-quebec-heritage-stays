import Link from "next/link";
import { db } from "@/lib/db";
import { formatCAD, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const staff = await db.staff.findMany({
    orderBy: [{ active: "desc" }, { lastName: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Personnel"
        description={`${staff.length} employé${staff.length > 1 ? "s" : ""}`}
        action={{ href: "/personnel/nouveau", label: "+ Nouvel employé" }}
      />

      {staff.length === 0 ? (
        <EmptyState title="Aucun employé" action={{ href: "/personnel/nouveau", label: "Ajouter" }} />
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr><th>Nom</th><th>Rôle</th><th>Courriel</th><th>Téléphone</th><th>Taux horaire</th><th>Embauche</th><th></th></tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id}>
                  <td><Link href={`/personnel/${s.id}/modifier`} className="font-medium text-forest-700 hover:underline">{s.lastName}, {s.firstName}</Link></td>
                  <td><Badge tone="blue">{s.role}</Badge></td>
                  <td className="text-parchment-700">{s.email}</td>
                  <td className="text-parchment-700">{s.phone ?? "—"}</td>
                  <td>{s.hourlyRate ? `${formatCAD(s.hourlyRate)} / h` : "—"}</td>
                  <td className="text-parchment-700 text-xs">{formatDate(s.hiredAt)}</td>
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
