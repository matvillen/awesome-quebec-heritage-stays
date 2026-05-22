import Link from "next/link";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { createBooking } from "../actions";

export default async function NewBookingPage({ searchParams }: { searchParams: { propertyId?: string; guestId?: string } }) {
  const [properties, guests] = await Promise.all([
    db.property.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, nightlyRate: true, cleaningFee: true, capacity: true } }),
    db.guest.findMany({ orderBy: [{ lastName: "asc" }, { firstName: "asc" }], select: { id: true, firstName: true, lastName: true, email: true } }),
  ]);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-3xl">
      <PageHeader title="Nouvelle réservation" description="Bloquer des dates pour un client." />

      <form action={createBooking} className="space-y-6">
        <div className="card">
          <div className="card-header"><div className="card-title">Détails</div></div>
          <div className="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="field-label">Propriété</label>
              <select name="propertyId" required defaultValue={searchParams.propertyId ?? ""} className="field-input">
                <option value="" disabled>— Choisir —</option>
                {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="field-label">Client</label>
              <div className="flex gap-2">
                <select name="guestId" required defaultValue={searchParams.guestId ?? ""} className="field-input">
                  <option value="" disabled>— Choisir —</option>
                  {guests.map((g) => <option key={g.id} value={g.id}>{g.lastName}, {g.firstName} — {g.email}</option>)}
                </select>
                <Link href="/clients/nouveau" className="btn-secondary whitespace-nowrap">+ Nouveau</Link>
              </div>
            </div>
            <div>
              <label className="field-label">Arrivée</label>
              <input type="date" name="checkIn" required min={today} className="field-input" />
            </div>
            <div>
              <label className="field-label">Départ</label>
              <input type="date" name="checkOut" required min={today} className="field-input" />
            </div>
            <div>
              <label className="field-label">Adultes</label>
              <input type="number" name="adults" min={1} defaultValue={2} required className="field-input" />
            </div>
            <div>
              <label className="field-label">Enfants</label>
              <input type="number" name="children" min={0} defaultValue={0} required className="field-input" />
            </div>
            <div>
              <label className="field-label">Statut</label>
              <select name="status" defaultValue="confirmée" required className="field-input">
                <option value="confirmée">Confirmée</option>
                <option value="en cours">En cours</option>
                <option value="terminée">Terminée</option>
              </select>
            </div>
            <div>
              <label className="field-label">Source</label>
              <select name="source" defaultValue="direct" required className="field-input">
                <option value="direct">Direct</option>
                <option value="airbnb">Airbnb</option>
                <option value="booking.com">Booking.com</option>
                <option value="téléphone">Téléphone</option>
                <option value="référence">Référence</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="field-label">Notes</label>
              <textarea name="notes" rows={3} className="field-input" placeholder="Allergies, demandes spéciales, heure d'arrivée..." />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body text-sm text-parchment-700">
            <strong className="text-parchment-900">Calcul automatique :</strong> le sous-total, les taxes (TPS 5 % + TVQ 9,975 %) et le total seront calculés selon le tarif de la propriété et le nombre de nuits.
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link href="/reservations" className="btn-secondary">Annuler</Link>
          <button type="submit" className="btn-primary">Créer la réservation</button>
        </div>
      </form>
    </div>
  );
}
