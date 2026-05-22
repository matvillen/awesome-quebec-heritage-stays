import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { PropertyForm } from "../../PropertyForm";
import { updateProperty, deleteProperty } from "../../actions";

export default async function EditPropertyPage({ params }: { params: { id: string } }) {
  const property = await db.property.findUnique({ where: { id: params.id } });
  if (!property) notFound();

  const update = updateProperty.bind(null, property.id);
  const remove = deleteProperty.bind(null, property.id);

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Modifier la propriété"
        description={property.name}
        action={
          <form action={remove}>
            <button type="submit" className="btn-danger">Supprimer</button>
          </form>
        }
      />
      <PropertyForm property={property} action={update} cancelHref={`/proprietes/${property.id}`} submitLabel="Enregistrer" />
    </div>
  );
}
