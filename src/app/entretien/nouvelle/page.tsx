import Link from "next/link";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { createTask } from "../actions";

const CATEGORIES = ["Toiture", "Plomberie", "Électricité", "Maçonnerie", "Boiserie", "Saisonnier", "Aménagement paysager", "Mécanique", "Restauration", "Autre"];

export default async function NewTaskPage({ searchParams }: { searchParams: { propertyId?: string } }) {
  const properties = await db.property.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  const staff = await db.staff.findMany({ where: { active: true }, orderBy: [{ lastName: "asc" }], select: { firstName: true, lastName: true, role: true } });

  return (
    <div className="max-w-3xl">
      <PageHeader title="Nouvelle tâche d'entretien" />
      <form action={createTask} className="space-y-6">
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
              <label className="field-label">Titre</label>
              <input name="title" required className="field-input" placeholder="Ex : Calfeutrage des fenêtres" />
            </div>
            <div>
              <label className="field-label">Catégorie</label>
              <select name="category" required className="field-input">
                <option value="" disabled>— Choisir —</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Priorité</label>
              <select name="priority" defaultValue="normale" required className="field-input">
                <option value="basse">Basse</option>
                <option value="normale">Normale</option>
                <option value="haute">Haute</option>
                <option value="urgente">Urgente</option>
              </select>
            </div>
            <div>
              <label className="field-label">Statut</label>
              <select name="status" defaultValue="à faire" required className="field-input">
                <option value="à faire">À faire</option>
                <option value="en cours">En cours</option>
                <option value="terminée">Terminée</option>
                <option value="reportée">Reportée</option>
              </select>
            </div>
            <div>
              <label className="field-label">Date prévue</label>
              <input type="date" name="scheduledFor" className="field-input" />
            </div>
            <div>
              <label className="field-label">Assignée à</label>
              <select name="assignedTo" className="field-input">
                <option value="">— Non assignée —</option>
                {staff.map((s) => <option key={`${s.firstName}-${s.lastName}`} value={`${s.firstName} ${s.lastName}`}>{s.firstName} {s.lastName} ({s.role})</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Coût estimé (CAD)</label>
              <input name="estimatedCost" type="number" min={0} step="0.01" className="field-input" />
            </div>
            <div className="md:col-span-2">
              <label className="field-label">Description</label>
              <textarea name="description" rows={3} className="field-input" />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Link href="/entretien" className="btn-secondary">Annuler</Link>
          <button type="submit" className="btn-primary">Créer la tâche</button>
        </div>
      </form>
    </div>
  );
}
