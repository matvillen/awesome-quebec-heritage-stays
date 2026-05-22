import { PageHeader } from "@/components/PageHeader";
import { PropertyForm } from "../PropertyForm";
import { createProperty } from "../actions";

export default function NewPropertyPage() {
  return (
    <div className="max-w-4xl">
      <PageHeader title="Nouvelle propriété" description="Ajouter un hébergement patrimonial au portefeuille." />
      <PropertyForm action={createProperty} cancelHref="/proprietes" submitLabel="Créer la propriété" />
    </div>
  );
}
