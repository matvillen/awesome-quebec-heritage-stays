import Link from "next/link";
import type { Guest } from "@prisma/client";

export function GuestForm({
  guest,
  action,
  cancelHref,
  submitLabel = "Enregistrer",
}: {
  guest?: Partial<Guest>;
  action: (formData: FormData) => void;
  cancelHref: string;
  submitLabel?: string;
}) {
  const g = guest ?? {};
  return (
    <form action={action} className="space-y-6">
      <div className="card">
        <div className="card-header"><div className="card-title">Informations</div></div>
        <div className="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="field-label">Prénom</label>
            <input name="firstName" required defaultValue={g.firstName ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Nom</label>
            <input name="lastName" required defaultValue={g.lastName ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Courriel</label>
            <input name="email" type="email" required defaultValue={g.email ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Téléphone</label>
            <input name="phone" defaultValue={g.phone ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Langue</label>
            <select name="language" defaultValue={g.language ?? "fr"} className="field-input">
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label className="field-label">Ville</label>
            <input name="city" defaultValue={g.city ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Province / État</label>
            <input name="province" defaultValue={g.province ?? ""} className="field-input" placeholder="QC" />
          </div>
          <div>
            <label className="field-label">Pays</label>
            <input name="country" defaultValue={g.country ?? "Canada"} className="field-input" />
          </div>
          <div className="md:col-span-2 flex items-center gap-2">
            <input type="checkbox" id="vip" name="vip" defaultChecked={g.vip ?? false} className="h-4 w-4 rounded border-parchment-300 text-forest-700 focus:ring-forest-600" />
            <label htmlFor="vip" className="text-sm text-parchment-800">Client VIP</label>
          </div>
          <div className="md:col-span-2">
            <label className="field-label">Notes</label>
            <textarea name="notes" rows={3} defaultValue={g.notes ?? ""} className="field-input" placeholder="Préférences, allergies, particularités..." />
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
