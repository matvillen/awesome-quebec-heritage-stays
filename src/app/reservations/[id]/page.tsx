import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatCAD, formatDate, nightsBetween } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { BookingStatusBadge } from "@/components/Badge";
import { cancelBooking, generateInvoiceForBooking } from "../actions";

export const dynamic = "force-dynamic";

export default async function BookingDetailPage({ params }: { params: { id: string } }) {
  const booking = await db.booking.findUnique({
    where: { id: params.id },
    include: { property: true, guest: true, invoices: true },
  });
  if (!booking) notFound();

  const cancel = cancelBooking.bind(null, booking.id);
  const generate = generateInvoiceForBooking.bind(null, booking.id);
  const nights = nightsBetween(booking.checkIn, booking.checkOut);

  return (
    <div>
      <PageHeader
        title={`Réservation ${booking.reference}`}
        description={`${booking.property.name} — ${booking.guest.firstName} ${booking.guest.lastName}`}
        action={
          <div className="flex gap-2">
            {booking.invoices.length === 0 ? (
              <form action={generate}><button type="submit" className="btn-primary">Générer facture</button></form>
            ) : (
              <Link href={`/factures/${booking.invoices[0].id}`} className="btn-secondary">Voir la facture</Link>
            )}
            {booking.status !== "annulée" && (
              <form action={cancel}><button type="submit" className="btn-danger">Annuler</button></form>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="card lg:col-span-2">
          <div className="card-header">
            <div className="card-title">Détails du séjour</div>
            <BookingStatusBadge status={booking.status} />
          </div>
          <div className="card-body">
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Arrivée</dt>
                <dd className="font-medium mt-0.5">{formatDate(booking.checkIn)}</dd>
              </div>
              <div>
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Départ</dt>
                <dd className="font-medium mt-0.5">{formatDate(booking.checkOut)}</dd>
              </div>
              <div>
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Durée</dt>
                <dd className="font-medium mt-0.5">{nights} nuit{nights > 1 ? "s" : ""}</dd>
              </div>
              <div>
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Occupants</dt>
                <dd className="font-medium mt-0.5">{booking.adults} adulte{booking.adults > 1 ? "s" : ""}{booking.children > 0 ? `, ${booking.children} enfant${booking.children > 1 ? "s" : ""}` : ""}</dd>
              </div>
              <div>
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Source</dt>
                <dd className="font-medium mt-0.5">{booking.source}</dd>
              </div>
              <div className="col-span-3">
                <dt className="text-parchment-600 text-xs uppercase tracking-wide">Propriété</dt>
                <dd className="font-medium mt-0.5"><Link href={`/proprietes/${booking.property.id}`} className="text-forest-700 hover:underline">{booking.property.name}</Link> — {booking.property.city}</dd>
              </div>
            </dl>
            {booking.notes && (
              <div className="mt-5 pt-5 border-t border-parchment-100">
                <div className="text-parchment-600 text-xs uppercase tracking-wide mb-1">Notes</div>
                <p className="text-parchment-800 text-sm whitespace-pre-line">{booking.notes}</p>
              </div>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header"><div className="card-title">Récapitulatif</div></div>
          <div className="card-body space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-parchment-700">Hébergement ({nights} × {formatCAD(booking.property.nightlyRate)})</span>
              <span>{formatCAD(booking.property.nightlyRate * nights)}</span>
            </div>
            {booking.property.cleaningFee > 0 && (
              <div className="flex justify-between">
                <span className="text-parchment-700">Frais de ménage</span>
                <span>{formatCAD(booking.property.cleaningFee)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-parchment-100">
              <span className="text-parchment-700">Sous-total</span>
              <span>{formatCAD(booking.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-parchment-700">TPS + TVQ</span>
              <span>{formatCAD(booking.taxes)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-parchment-200 font-medium">
              <span>Total</span>
              <span className="font-serif text-lg text-parchment-900">{formatCAD(booking.total)}</span>
            </div>
          </div>
        </section>

        <section className="card lg:col-span-3">
          <div className="card-header"><div className="card-title">Client</div></div>
          <div className="card-body grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div>
              <dt className="text-parchment-600 text-xs uppercase tracking-wide">Nom</dt>
              <dd className="font-medium mt-0.5"><Link href={`/clients/${booking.guest.id}`} className="text-forest-700 hover:underline">{booking.guest.firstName} {booking.guest.lastName}</Link></dd>
            </div>
            <div>
              <dt className="text-parchment-600 text-xs uppercase tracking-wide">Courriel</dt>
              <dd className="font-medium mt-0.5">{booking.guest.email}</dd>
            </div>
            <div>
              <dt className="text-parchment-600 text-xs uppercase tracking-wide">Téléphone</dt>
              <dd className="font-medium mt-0.5">{booking.guest.phone ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-parchment-600 text-xs uppercase tracking-wide">Ville</dt>
              <dd className="font-medium mt-0.5">{booking.guest.city ?? "—"}{booking.guest.province ? `, ${booking.guest.province}` : ""}</dd>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
