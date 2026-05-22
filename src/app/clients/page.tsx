import Link from "next/link";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function GuestsPage() {
  const guests = await db.guest.findMany({
    orderBy: [{ vip: "desc" }, { lastName: "asc" }],
    include: { _count: { select: { bookings: true } } },
  });

  return (
    <div>
      <PageHeader
        title="Clients"
        description={`${guests.length} client${guests.length > 1 ? "s" : ""} au fichier`}
        action={{ href: "/clients/nouveau", label: "+ Nouveau client" }}
      />

      {guests.length === 0 ? (
        <EmptyState title="Aucun client" action={{ href: "/clients/nouveau", label: "Ajouter un client" }} />
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Courriel</th>
                <th>Téléphone</th>
                <th>Ville</th>
                <th>Séjours</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {guests.map((g) => (
                <tr key={g.id}>
                  <td>
                    <Link href={`/clients/${g.id}`} className="font-medium text-forest-700 hover:underline">
                      {g.lastName}, {g.firstName}
                    </Link>
                    {g.vip && <Badge tone="purple">VIP</Badge>}
                  </td>
                  <td className="text-parchment-700">{g.email}</td>
                  <td className="text-parchment-700">{g.phone ?? "—"}</td>
                  <td className="text-parchment-700">{g.city ?? "—"}{g.province ? `, ${g.province}` : ""}{g.country !== "Canada" ? ` · ${g.country}` : ""}</td>
                  <td>{g._count.bookings}</td>
                  <td className="text-right">
                    <Badge tone="gray">{g.language === "fr" ? "FR" : "EN"}</Badge>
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
