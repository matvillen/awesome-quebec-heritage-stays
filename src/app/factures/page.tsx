import Link from "next/link";
import { db } from "@/lib/db";
import { formatCAD, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { InvoiceStatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function InvoicesPage({ searchParams }: { searchParams: { status?: string } }) {
  const where = searchParams.status ? { status: searchParams.status } : {};
  const invoices = await db.invoice.findMany({
    where,
    include: { guest: true, booking: { include: { property: true } } },
    orderBy: { issuedAt: "desc" },
  });

  const [totalPaid, totalUnpaid] = await Promise.all([
    db.invoice.aggregate({ _sum: { total: true }, where: { status: "payée" } }),
    db.invoice.aggregate({ _sum: { total: true }, _count: true, where: { status: { in: ["envoyée", "en retard"] } } }),
  ]);

  const statuses = ["brouillon", "envoyée", "payée", "en retard", "annulée"];

  return (
    <div>
      <PageHeader
        title="Factures"
        description={`Revenus encaissés : ${formatCAD(totalPaid._sum.total ?? 0)} · À recevoir : ${formatCAD(totalUnpaid._sum.total ?? 0)} (${totalUnpaid._count})`}
      />

      <div className="flex flex-wrap gap-2 mb-4">
        <Link href="/factures" className={`btn ${!searchParams.status ? "btn-primary" : "btn-secondary"}`}>Toutes</Link>
        {statuses.map((s) => (
          <Link key={s} href={`/factures?status=${encodeURIComponent(s)}`} className={`btn ${searchParams.status === s ? "btn-primary" : "btn-secondary"}`}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </Link>
        ))}
      </div>

      {invoices.length === 0 ? (
        <EmptyState title="Aucune facture" description="Les factures sont générées depuis les réservations." />
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Numéro</th>
                <th>Client</th>
                <th>Propriété</th>
                <th>Émise</th>
                <th>Échéance</th>
                <th>Total</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td><Link href={`/factures/${inv.id}`} className="font-medium text-forest-700 hover:underline">{inv.number}</Link></td>
                  <td><Link href={`/clients/${inv.guest.id}`} className="hover:underline">{inv.guest.firstName} {inv.guest.lastName}</Link></td>
                  <td className="text-parchment-700 text-xs">{inv.booking?.property.name ?? "—"}</td>
                  <td className="text-parchment-700 text-xs">{formatDate(inv.issuedAt)}</td>
                  <td className="text-parchment-700 text-xs">{formatDate(inv.dueAt)}</td>
                  <td className="font-medium">{formatCAD(inv.total)}</td>
                  <td><InvoiceStatusBadge status={inv.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
