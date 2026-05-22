import Link from "next/link";
import type { Supplier } from "@prisma/client";

const CATEGORIES = ["Entretien", "Restauration", "Buanderie", "Énergie", "Assurance", "Marketing", "Comptabilité", "Autre"];

export function SupplierForm({
  supplier,
  action,
  cancelHref,
  submitLabel = "Enregistrer",
}: {
  supplier?: Partial<Supplier>;
  action: (formData: FormData) => void;
  cancelHref: string;
  submitLabel?: string;
}) {
  const s = supplier ?? {};
  return (
    <form action={action} className="space-y-6">
      <div className="card">
        <div className="card-header"><div className="card-title">Informations</div></div>
        <div className="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="field-label">Nom</label>
            <input name="name" required defaultValue={s.name ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Catégorie</label>
            <select name="category" required defaultValue={s.category ?? ""} className="field-input">
              <option value="" disabled>— Choisir —</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Personne-ressource</label>
            <input name="contactName" defaultValue={s.contactName ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Courriel</label>
            <input name="email" type="email" defaultValue={s.email ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Téléphone</label>
            <input name="phone" defaultValue={s.phone ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Adresse</label>
            <input name="address" defaultValue={s.address ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Ville</label>
            <input name="city" defaultValue={s.city ?? ""} className="field-input" />
          </div>
          <div className="md:col-span-2">
            <label className="field-label">Notes</label>
            <textarea name="notes" rows={3} defaultValue={s.notes ?? ""} className="field-input" />
          </div>
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="active" defaultChecked={s.active ?? true} className="h-4 w-4 rounded border-parchment-300 text-forest-700 focus:ring-forest-600" />
              <span className="text-parchment-800">Fournisseur actif</span>
            </label>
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
