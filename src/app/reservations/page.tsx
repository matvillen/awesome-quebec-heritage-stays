import Link from "next/link";
import { db } from "@/lib/db";
import { formatCAD, formatDate, nightsBetween } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { BookingStatusBadge, Badge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function BookingsPage({ searchParams }: { searchParams: { status?: string } }) {
  const where = searchParams.status ? { status: searchParams.status } : {};
  const bookings = await db.booking.findMany({
    where,
    include: { property: true, guest: true, invoices: { select: { id: true, status: true } } },
    orderBy: { checkIn: "desc" },
  });

  const counts = await db.booking.groupBy({
    by: ["status"],
    _count: true,
  });
  const countByStatus = Object.fromEntries(counts.map((c) => [c.status, c._count]));
  const total = bookings.length;

  const statuses = ["confirmée", "en cours", "terminée", "annulée"];

  return (
    <div>
      <PageHeader
        title="Réservations"
        description={`${total} réservation${total > 1 ? "s" : ""}`}
        action={{ href: "/reservations/nouvelle", label: "+ Nouvelle réservation" }}
      />

      <div className="flex flex-wrap gap-2 mb-4">
        <Link href="/reservations" className={`btn ${!searchParams.status ? "btn-primary" : "btn-secondary"}`}>
          Toutes
        </Link>
        {statuses.map((s) => (
          <Link key={s} href={`/reservations?status=${encodeURIComponent(s)}`} className={`btn ${searchParams.status === s ? "btn-primary" : "btn-secondary"}`}>
            {s.charAt(0).toUpperCase() + s.slice(1)} <span className="ml-1 text-xs opacity-70">({countByStatus[s] ?? 0})</span>
          </Link>
        ))}
      </div>

      {bookings.length === 0 ? (
        <EmptyState title="Aucune réservation" description="Créez la première réservation pour cette période." action={{ href: "/reservations/nouvelle", label: "Nouvelle réservation" }} />
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Propriété</th>
                <th>Client</th>
                <th>Arrivée → Départ</th>
                <th>Total</th>
                <th>Source</th>
                <th>Statut</th>
                <th>Facture</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>
                    <Link href={`/reservations/${b.id}`} className="font-medium text-forest-700 hover:underline">{b.reference}</Link>
                  </td>
                  <td className="text-parchment-700">{b.property.name}</td>
                  <td>
                    <Link href={`/clients/${b.guest.id}`} className="hover:underline">{b.guest.firstName} {b.guest.lastName}</Link>
                  </td>
                  <td className="text-parchment-700">
                    {formatDate(b.checkIn)} → {formatDate(b.checkOut)}
                    <div className="text-xs text-parchment-500">{nightsBetween(b.checkIn, b.checkOut)} nuit(s) · {b.adults + b.children} pers.</div>
                  </td>
                  <td className="font-medium">{formatCAD(b.total)}</td>
                  <td className="text-parchment-700 text-xs">{b.source}</td>
                  <td><BookingStatusBadge status={b.status} /></td>
                  <td>
                    {b.invoices[0] ? (
                      <Link href={`/factures/${b.invoices[0].id}`} className="text-forest-700 hover:underline text-xs">Voir</Link>
                    ) : (
                      <span className="text-parchment-500 text-xs">—</span>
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
