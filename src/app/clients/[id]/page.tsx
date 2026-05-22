import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatCAD, formatDate, nightsBetween } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { Badge, BookingStatusBadge, InvoiceStatusBadge } from "@/components/Badge";

export const dynamic = "force-dynamic";

export default async function GuestDetailPage({ params }: { params: { id: string } }) {
  const guest = await db.guest.findUnique({
    where: { id: params.id },
    include: {
      bookings: { orderBy: { checkIn: "desc" }, include: { property: true } },
      invoices: { orderBy: { issuedAt: "desc" } },
    },
  });
  if (!guest) notFound();

  const totalSpent = guest.invoices.filter(i => i.status === "payée").reduce((sum, i) => sum + i.total, 0);

  return (
    <div>
      <PageHeader
        title={`${guest.firstName} ${guest.lastName}`}
        description={guest.email}
        action={<Link href={`/clients/${guest.id}/modifier`} className="btn-secondary">Modifier</Link>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <section className="card lg:col-span-2">
          <div className="card-header">
            <div className="card-title">Coordonnées</div>
            <div className="flex gap-2">
              {guest.vip && <Badge tone="purple">VIP</Badge>}
              <Badge tone="gray">{guest.language === "fr" ? "Français" : "English"}</Badge>
            </div>
          </div>
          <div className="card-body grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-parchment-600 text-xs uppercase tracking-wide">Courriel</dt>
              <dd className="font-medium mt-0.5">{guest.email}</dd>
            </div>
            <div>
              <dt className="text-parchment-600 text-xs uppercase tracking-wide">Téléphone</dt>
              <dd className="font-medium mt-0.5">{guest.phone ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-parchment-600 text-xs uppercase tracking-wide">Ville</dt>
              <dd className="font-medium mt-0.5">{guest.city ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-parchment-600 text-xs uppercase tracking-wide">Pays</dt>
              <dd className="font-medium mt-0.5">{guest.country}{guest.province ? `, ${guest.province}` : ""}</dd>
            </div>
            {guest.notes && (
              <div className="md:col-span-2 pt-3 border-t border-parchment-100">
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Notes</dt>
                <dd className="mt-1 whitespace-pre-line">{guest.notes}</dd>
              </div>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header"><div className="card-title">Valeur client</div></div>
          <div className="card-body space-y-3">
            <div>
              <div className="text-xs uppercase tracking-wide text-parchment-600">Séjours</div>
              <div className="font-serif text-2xl mt-1">{guest.bookings.length}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-parchment-600">Montant total payé</div>
              <div className="font-serif text-2xl text-forest-700 mt-1">{formatCAD(totalSpent)}</div>
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card">
          <div className="card-header">
            <div className="card-title">Réservations</div>
            <Link href={`/reservations/nouvelle?guestId=${guest.id}`} className="text-sm text-forest-700 hover:underline">+ Nouvelle</Link>
          </div>
          <div className="card-body p-0">
            {guest.bookings.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-parchment-600">Aucune réservation.</div>
            ) : (
              <table className="table">
                <thead><tr><th>Réf.</th><th>Propriété</th><th>Dates</th><th>Statut</th></tr></thead>
                <tbody>
                  {guest.bookings.map((b) => (
                    <tr key={b.id}>
                      <td><Link href={`/reservations/${b.id}`} className="text-forest-700 hover:underline">{b.reference}</Link></td>
                      <td className="text-parchment-700 text-xs">{b.property.name}</td>
                      <td className="text-xs">{formatDate(b.checkIn)} · {nightsBetween(b.checkIn, b.checkOut)}n</td>
                      <td><BookingStatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header"><div className="card-title">Factures</div></div>
          <div className="card-body p-0">
            {guest.invoices.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-parchment-600">Aucune facture.</div>
            ) : (
              <table className="table">
                <thead><tr><th>Numéro</th><th>Date</th><th>Total</th><th>Statut</th></tr></thead>
                <tbody>
                  {guest.invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td><Link href={`/factures/${inv.id}`} className="text-forest-700 hover:underline">{inv.number}</Link></td>
                      <td className="text-parchment-700 text-xs">{formatDate(inv.issuedAt)}</td>
                      <td>{formatCAD(inv.total)}</td>
                      <td><InvoiceStatusBadge status={inv.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
