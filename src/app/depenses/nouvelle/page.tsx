import Link from "next/link";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { createExpense } from "../actions";

const CATEGORIES = ["Entretien", "Services publics", "Restauration", "Assurance", "Marketing", "Buanderie", "Personnel", "Autre"];

export default async function NewExpensePage() {
  const [suppliers, properties] = await Promise.all([
    db.supplier.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.property.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-3xl">
      <PageHeader title="Nouvelle dépense" />
      <form action={createExpense} className="space-y-6">
        <div className="card">
          <div className="card-header"><div className="card-title">Détails</div></div>
          <div className="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="field-label">Fournisseur</label>
              <select name="supplierId" required className="field-input">
                <option value="" disabled>— Choisir —</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Propriété (optionnel)</label>
              <select name="propertyId" className="field-input">
                <option value="">— Toutes / général —</option>
                {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Catégorie</label>
              <select name="category" required className="field-input">
                <option value="" disabled>— Choisir —</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Date</label>
              <input name="incurredAt" type="date" required defaultValue={today} className="field-input" />
            </div>
            <div className="md:col-span-2">
              <label className="field-label">Description</label>
              <input name="description" required className="field-input" placeholder="Ex : Réparation toiture en ardoise" />
            </div>
            <div>
              <label className="field-label">Montant avant taxes (CAD)</label>
              <input name="amount" type="number" min={0} step="0.01" required className="field-input" />
            </div>
            <div>
              <label className="field-label">Taxes (CAD)</label>
              <input name="taxes" type="number" min={0} step="0.01" defaultValue={0} required className="field-input" />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Link href="/depenses" className="btn-secondary">Annuler</Link>
          <button type="submit" className="btn-primary">Enregistrer la dépense</button>
        </div>
      </form>
    </div>
  );
}
