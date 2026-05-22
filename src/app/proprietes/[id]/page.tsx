import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatCAD, formatDate, nightsBetween } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { Badge, BookingStatusBadge, MaintenanceStatusBadge } from "@/components/Badge";

export const dynamic = "force-dynamic";

export default async function PropertyDetailPage({ params }: { params: { id: string } }) {
  const property = await db.property.findUnique({
    where: { id: params.id },
    include: {
      bookings: {
        orderBy: { checkIn: "desc" },
        include: { guest: true },
        take: 10,
      },
      maintenanceTasks: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      inventoryItems: {
        orderBy: { name: "asc" },
      },
    },
  });

  if (!property) notFound();

  const amenities = property.amenities ? property.amenities.split(",").map(a => a.trim()).filter(Boolean) : [];

  const revenueAgg = await db.booking.aggregate({
    _sum: { subtotal: true },
    _count: true,
    where: { propertyId: property.id, status: { in: ["terminée", "en cours"] } },
  });

  return (
    <div>
      <PageHeader
        title={property.name}
        description={`${property.type} · ${property.city}, ${property.region}${property.yearBuilt ? ` · ${property.yearBuilt}` : ""}`}
        action={<Link href={`/proprietes/${property.id}/modifier`} className="btn-secondary">Modifier</Link>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <section className="card lg:col-span-2">
          <div className="card-header">
            <div className="card-title">Informations</div>
            <div className="flex gap-2">
              {property.active ? <Badge tone="green">Active</Badge> : <Badge tone="gray">Inactive</Badge>}
              {property.heritageStatus && property.heritageStatus !== "Aucun" && <Badge tone="purple">{property.heritageStatus}</Badge>}
            </div>
          </div>
          <div className="card-body space-y-4">
            {property.description && <p className="text-parchment-800">{property.description}</p>}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Capacité</dt>
                <dd className="text-parchment-900 font-medium mt-0.5">{property.capacity} pers.</dd>
              </div>
              <div>
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Chambres</dt>
                <dd className="text-parchment-900 font-medium mt-0.5">{property.bedrooms}</dd>
              </div>
              <div>
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Salles de bain</dt>
                <dd className="text-parchment-900 font-medium mt-0.5">{property.bathrooms}</dd>
              </div>
              <div>
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Tarif / nuit</dt>
                <dd className="text-parchment-900 font-medium mt-0.5">{formatCAD(property.nightlyRate)}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Adresse</dt>
                <dd className="text-parchment-900 font-medium mt-0.5">{property.address}, {property.city}{property.postalCode ? ` ${property.postalCode}` : ""}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Frais de ménage</dt>
                <dd className="text-parchment-900 font-medium mt-0.5">{formatCAD(property.cleaningFee)}</dd>
              </div>
            </dl>
            {amenities.length > 0 && (
              <div>
                <div className="text-parchment-600 text-xs uppercase tracking-wide mb-2">Commodités</div>
                <div className="flex flex-wrap gap-2">
                  {amenities.map((a) => <Badge key={a} tone="gray">{a}</Badge>)}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header"><div className="card-title">Performance</div></div>
          <div className="card-body space-y-3">
            <div>
              <div className="text-xs uppercase tracking-wide text-parchment-600">Séjours réalisés / en cours</div>
              <div className="font-serif text-2xl text-parchment-900 mt-1">{revenueAgg._count}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-parchment-600">Revenus bruts (hors taxes)</div>
              <div className="font-serif text-2xl text-forest-700 mt-1">{formatCAD(revenueAgg._sum.subtotal ?? 0)}</div>
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card">
          <div className="card-header">
            <div className="card-title">Réservations récentes</div>
            <Link href={`/reservations/nouvelle?propertyId=${property.id}`} className="text-sm text-forest-700 hover:underline">+ Nouvelle</Link>
          </div>
          <div className="card-body p-0">
            {property.bookings.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-parchment-600">Aucune réservation.</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Réf.</th>
                    <th>Client</th>
                    <th>Dates</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {property.bookings.map((b) => (
                    <tr key={b.id}>
                      <td><Link href={`/reservations/${b.id}`} className="text-forest-700 hover:underline">{b.reference}</Link></td>
                      <td>{b.guest.firstName} {b.guest.lastName}</td>
                      <td className="text-parchment-700 text-xs">{formatDate(b.checkIn)} → {formatDate(b.checkOut)} <span className="text-parchment-500">({nightsBetween(b.checkIn, b.checkOut)}n)</span></td>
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
            <div className="card-title">Entretien</div>
            <Link href={`/entretien/nouvelle?propertyId=${property.id}`} className="text-sm text-forest-700 hover:underline">+ Tâche</Link>
          </div>
          <div className="card-body p-0">
            {property.maintenanceTasks.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-parchment-600">Aucune tâche d'entretien.</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Tâche</th>
                    <th>Catégorie</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {property.maintenanceTasks.map((t) => (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td className="text-parchment-700">{t.category}</td>
                      <td><MaintenanceStatusBadge status={t.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      {property.inventoryItems.length > 0 && (
        <section className="card mt-6">
          <div className="card-header"><div className="card-title">Inventaire de la propriété</div></div>
          <div className="card-body p-0">
            <table className="table">
              <thead><tr><th>Article</th><th>Catégorie</th><th>Quantité</th><th>Seuil</th></tr></thead>
              <tbody>
                {property.inventoryItems.map((i) => (
                  <tr key={i.id}>
                    <td>{i.name}</td>
                    <td className="text-parchment-700">{i.category}</td>
                    <td className={i.quantity <= i.reorderAt ? "font-medium text-amber-700" : ""}>{i.quantity}</td>
                    <td className="text-parchment-600">{i.reorderAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
