import Link from "next/link";
import type { Property } from "@prisma/client";

const TYPES = [
  "École de rang",
  "Maison de phare",
  "Manoir",
  "Presbytère",
  "Moulin",
  "Maison de pêcheur",
  "Maison ancestrale",
  "Auberge historique",
];

const REGIONS = [
  "Charlevoix",
  "Bas-Saint-Laurent",
  "Gaspésie",
  "Côte-Nord",
  "Saguenay-Lac-Saint-Jean",
  "Capitale-Nationale",
  "Mauricie",
  "Cantons-de-l'Est",
  "Outaouais",
  "Laurentides",
  "Lanaudière",
  "Montérégie",
  "Centre-du-Québec",
  "Îles-de-la-Madeleine",
];

const HERITAGE = ["Classé", "Cité", "Reconnu", "Aucun"];

export function PropertyForm({
  property,
  action,
  cancelHref,
  submitLabel = "Enregistrer",
}: {
  property?: Partial<Property>;
  action: (formData: FormData) => void;
  cancelHref: string;
  submitLabel?: string;
}) {
  const p = property ?? {};

  return (
    <form action={action} className="space-y-6">
      <div className="card">
        <div className="card-header"><div className="card-title">Identification</div></div>
        <div className="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="field-label">Nom de la propriété</label>
            <input name="name" required defaultValue={p.name ?? ""} className="field-input" placeholder="L'Ancienne École de…" />
          </div>
          <div>
            <label className="field-label">Type</label>
            <select name="type" required defaultValue={p.type ?? ""} className="field-input">
              <option value="" disabled>— Choisir —</option>
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Statut patrimonial</label>
            <select name="heritageStatus" defaultValue={p.heritageStatus ?? ""} className="field-input">
              <option value="">— Aucun —</option>
              {HERITAGE.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Année de construction</label>
            <input name="yearBuilt" type="number" min={1500} max={new Date().getFullYear()} defaultValue={p.yearBuilt ?? ""} className="field-input" />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="active" defaultChecked={p.active ?? true} className="h-4 w-4 rounded border-parchment-300 text-forest-700 focus:ring-forest-600" />
              <span className="text-parchment-800">Propriété active (disponible à la location)</span>
            </label>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">Adresse</div></div>
        <div className="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="field-label">Adresse</label>
            <input name="address" required defaultValue={p.address ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Ville</label>
            <input name="city" required defaultValue={p.city ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Région touristique</label>
            <select name="region" required defaultValue={p.region ?? ""} className="field-input">
              <option value="" disabled>— Choisir —</option>
              {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Code postal</label>
            <input name="postalCode" defaultValue={p.postalCode ?? ""} className="field-input" placeholder="G0T 1V0" />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">Capacité et tarifs</div></div>
        <div className="card-body grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="field-label">Capacité (pers.)</label>
            <input name="capacity" type="number" min={1} required defaultValue={p.capacity ?? 2} className="field-input" />
          </div>
          <div>
            <label className="field-label">Chambres</label>
            <input name="bedrooms" type="number" min={0} required defaultValue={p.bedrooms ?? 1} className="field-input" />
          </div>
          <div>
            <label className="field-label">Salles de bain</label>
            <input name="bathrooms" type="number" min={0} required defaultValue={p.bathrooms ?? 1} className="field-input" />
          </div>
          <div>
            <label className="field-label">Tarif / nuit (CAD)</label>
            <input name="nightlyRate" type="number" min={0} step="0.01" required defaultValue={p.nightlyRate ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Frais de ménage (CAD)</label>
            <input name="cleaningFee" type="number" min={0} step="0.01" defaultValue={p.cleaningFee ?? 0} className="field-input" />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">Description et commodités</div></div>
        <div className="card-body space-y-4">
          <div>
            <label className="field-label">Description</label>
            <textarea name="description" rows={3} defaultValue={p.description ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Commodités</label>
            <input name="amenities" defaultValue={p.amenities ?? ""} className="field-input" placeholder="Wifi,Foyer,Vue sur fleuve" />
            <div className="field-help">Séparées par des virgules.</div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Link href={cancelHref} className="btn-secondary">Annuler</Link>
        <button type="submit" className="btn-primary">{submitLabel}</button>
      </div>
    </form>
  );
}
