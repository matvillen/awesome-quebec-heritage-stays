import Link from "next/link";
import type { Staff } from "@prisma/client";

const ROLES = ["Gestionnaire", "Préposé à l'accueil", "Préposé", "Ménage", "Entretien", "Cuisine", "Maintenance saisonnière"];

export function StaffForm({
  staff,
  action,
  cancelHref,
  submitLabel = "Enregistrer",
}: {
  staff?: Partial<Staff>;
  action: (formData: FormData) => void;
  cancelHref: string;
  submitLabel?: string;
}) {
  const s = staff ?? {};
  return (
    <form action={action} className="space-y-6">
      <div className="card">
        <div className="card-header"><div className="card-title">Informations</div></div>
        <div className="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="field-label">Prénom</label>
            <input name="firstName" required defaultValue={s.firstName ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Nom</label>
            <input name="lastName" required defaultValue={s.lastName ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Courriel</label>
            <input name="email" type="email" required defaultValue={s.email ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Téléphone</label>
            <input name="phone" defaultValue={s.phone ?? ""} className="field-input" />
          </div>
          <div>
            <label className="field-label">Rôle</label>
            <select name="role" required defaultValue={s.role ?? ""} className="field-input">
              <option value="" disabled>— Choisir —</option>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Taux horaire (CAD)</label>
            <input name="hourlyRate" type="number" min={0} step="0.01" defaultValue={s.hourlyRate ?? ""} className="field-input" />
          </div>
          <div className="md:col-span-2">
            <label className="field-label">Notes</label>
            <textarea name="notes" rows={3} defaultValue={s.notes ?? ""} className="field-input" />
          </div>
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="active" defaultChecked={s.active ?? true} className="h-4 w-4 rounded border-parchment-300 text-forest-700" />
              <span className="text-parchment-800">Employé actif</span>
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
