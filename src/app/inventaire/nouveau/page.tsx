import Link from "next/link";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { createItem } from "../actions";

const CATEGORIES = ["Literie", "Salle de bain", "Cuisine", "Consommables", "Mobilier", "Décoration", "Entretien"];

export default async function NewItemPage() {
  const properties = await db.property.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });

  return (
    <div className="max-w-3xl">
      <PageHeader title="Nouvel article" />
      <form action={createItem} className="space-y-6">
        <div className="card">
          <div className="card-header"><div className="card-title">Détails</div></div>
          <div className="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="field-label">Nom de l'article</label>
              <input name="name" required className="field-input" placeholder="Ex : Draps Queen blanc" />
            </div>
            <div>
              <label className="field-label">Catégorie</label>
              <select name="category" required className="field-input">
                <option value="" disabled>— Choisir —</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Propriété (optionnel)</label>
              <select name="propertyId" className="field-input">
                <option value="">— Stock général —</option>
                {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Quantité</label>
              <input name="quantity" type="number" min={0} required defaultValue={0} className="field-input" />
            </div>
            <div>
              <label className="field-label">Seuil de réapprovisionnement</label>
              <input name="reorderAt" type="number" min={0} required defaultValue={0} className="field-input" />
            </div>
            <div>
              <label className="field-label">Coût unitaire (CAD)</label>
              <input name="unitCost" type="number" min={0} step="0.01" className="field-input" />
            </div>
            <div>
              <label className="field-label">Emplacement</label>
              <input name="location" className="field-input" placeholder="Armoire, placard..." />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Link href="/inventaire" className="btn-secondary">Annuler</Link>
          <button className="btn-primary">Créer l'article</button>
        </div>
      </form>
    </div>
  );
}
