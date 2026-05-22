import Link from "next/link";
import { db } from "@/lib/db";
import { formatCAD, formatDate, nightsBetween } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { BookingStatusBadge, MaintenanceStatusBadge, PriorityBadge } from "@/components/Badge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const next30 = new Date(now.getTime() + 30 * 86400000);

  const [
    propertyCount,
    activeProperties,
    guestCount,
    bookingsThisMonth,
    upcomingBookings,
    inFlightBookings,
    revenueAgg,
    expenseAgg,
    unpaidInvoices,
    pendingExpenses,
    openTasks,
    urgentTasks,
    lowInventory,
  ] = await Promise.all([
    db.property.count(),
    db.property.count({ where: { active: true } }),
    db.guest.count(),
    db.booking.count({ where: { checkIn: { gte: startOfMonth, lt: startOfNextMonth } } }),
    db.booking.findMany({
      where: { checkIn: { gte: now, lt: next30 }, status: { in: ["confirmée", "en cours"] } },
      include: { property: true, guest: true },
      orderBy: { checkIn: "asc" },
      take: 6,
    }),
    db.booking.findMany({
      where: { status: "en cours" },
      include: { property: true, guest: true },
      orderBy: { checkIn: "asc" },
    }),
    db.invoice.aggregate({
      _sum: { total: true },
      where: { status: "payée", paidAt: { gte: startOfMonth, lt: startOfNextMonth } },
    }),
    db.expense.aggregate({
      _sum: { total: true },
      where: { status: "payée", paidAt: { gte: startOfMonth, lt: startOfNextMonth } },
    }),
    db.invoice.aggregate({
      _sum: { total: true },
      _count: true,
      where: { status: { in: ["envoyée", "en retard"] } },
    }),
    db.expense.aggregate({
      _sum: { total: true },
      _count: true,
      where: { status: "à payer" },
    }),
    db.maintenanceTask.findMany({
      where: { status: { in: ["à faire", "en cours"] } },
      include: { property: true },
      orderBy: [{ priority: "asc" }, { scheduledFor: "asc" }],
      take: 6,
    }),
    db.maintenanceTask.count({ where: { priority: "urgente", status: { not: "terminée" } } }),
    db.inventoryItem.findMany({
      where: { quantity: { lte: db.inventoryItem.fields.reorderAt } as any },
      take: 5,
    }).catch(() => db.inventoryItem.findMany({ take: 100 }).then(items => items.filter(i => i.quantity <= i.reorderAt).slice(0, 5))),
  ]);

  const revenue = revenueAgg._sum.total ?? 0;
  const expenses = expenseAgg._sum.total ?? 0;
  const netIncome = revenue - expenses;

  return (
    <div>
      <PageHeader
        title="Tableau de bord"
        description={`Vue d'ensemble — ${now.toLocaleDateString("fr-CA", { month: "long", year: "numeric" })}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Revenus du mois" value={formatCAD(revenue)} hint="Factures encaissées" tone="positive" />
        <StatCard label="Dépenses du mois" value={formatCAD(expenses)} hint="Décaissements" tone="negative" />
        <StatCard
          label="Marge nette"
          value={formatCAD(netIncome)}
          hint={revenue > 0 ? `${((netIncome / revenue) * 100).toFixed(1)} % de marge` : "—"}
          tone={netIncome >= 0 ? "positive" : "negative"}
        />
        <StatCard label="Réservations du mois" value={String(bookingsThisMonth)} hint="Arrivées prévues ce mois" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Propriétés actives" value={`${activeProperties} / ${propertyCount}`} />
        <StatCard label="Clients fichés" value={String(guestCount)} />
        <StatCard
          label="Factures impayées"
          value={formatCAD(unpaidInvoices._sum.total ?? 0)}
          hint={`${unpaidInvoices._count} en attente`}
          tone={unpaidInvoices._count > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Dépenses à payer"
          value={formatCAD(pendingExpenses._sum.total ?? 0)}
          hint={`${pendingExpenses._count} en attente`}
          tone={pendingExpenses._count > 0 ? "warning" : "default"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card">
          <div className="card-header">
            <div className="card-title">Arrivées à venir (30 jours)</div>
            <Link href="/reservations" className="text-sm text-forest-700 hover:underline">Voir tout</Link>
          </div>
          <div className="card-body p-0">
            {upcomingBookings.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-parchment-600">Aucune arrivée prévue.</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Réf.</th>
                    <th>Propriété</th>
                    <th>Client</th>
                    <th>Arrivée</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingBookings.map((b) => (
                    <tr key={b.id}>
                      <td><Link href={`/reservations/${b.id}`} className="text-forest-700 hover:underline">{b.reference}</Link></td>
                      <td className="text-parchment-700">{b.property.name}</td>
                      <td>{b.guest.firstName} {b.guest.lastName}</td>
                      <td className="text-parchment-700">{formatDate(b.checkIn)} <span className="text-parchment-500">· {nightsBetween(b.checkIn, b.checkOut)}n</span></td>
                      <td><BookingStatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-title">Entretien en cours{urgentTasks > 0 && <span className="ml-2 badge-red">{urgentTasks} urgent{urgentTasks > 1 ? "s" : ""}</span>}</div>
            <Link href="/entretien" className="text-sm text-forest-700 hover:underline">Voir tout</Link>
          </div>
          <div className="card-body p-0">
            {openTasks.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-parchment-600">Aucune tâche d'entretien en cours.</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Tâche</th>
                    <th>Propriété</th>
                    <th>Priorité</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {openTasks.map((t) => (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td className="text-parchment-700">{t.property.name}</td>
                      <td><PriorityBadge priority={t.priority} /></td>
                      <td><MaintenanceStatusBadge status={t.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-title">Séjours en cours</div>
          </div>
          <div className="card-body p-0">
            {inFlightBookings.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-parchment-600">Aucun séjour en cours.</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Propriété</th>
                    <th>Client</th>
                    <th>Départ</th>
                  </tr>
                </thead>
                <tbody>
                  {inFlightBookings.map((b) => (
                    <tr key={b.id}>
                      <td>{b.property.name}</td>
                      <td>{b.guest.firstName} {b.guest.lastName}</td>
                      <td className="text-parchment-700">{formatDate(b.checkOut)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-title">Inventaire à réapprovisionner</div>
            <Link href="/inventaire" className="text-sm text-forest-700 hover:underline">Voir tout</Link>
          </div>
          <div className="card-body p-0">
            {lowInventory.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-parchment-600">Tout est en stock.</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Catégorie</th>
                    <th>Stock</th>
                    <th>Seuil</th>
                  </tr>
                </thead>
                <tbody>
                  {lowInventory.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td className="text-parchment-700">{item.category}</td>
                      <td><span className="font-medium text-amber-700">{item.quantity}</span></td>
                      <td className="text-parchment-600">{item.reorderAt}</td>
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
