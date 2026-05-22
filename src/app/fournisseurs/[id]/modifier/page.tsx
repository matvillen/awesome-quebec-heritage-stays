import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { SupplierForm } from "../../SupplierForm";
import { updateSupplier, deleteSupplier } from "../../actions";

export default async function EditSupplierPage({ params }: { params: { id: string } }) {
  const supplier = await db.supplier.findUnique({ where: { id: params.id } });
  if (!supplier) notFound();

  const update = updateSupplier.bind(null, supplier.id);
  const remove = deleteSupplier.bind(null, supplier.id);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Modifier le fournisseur"
        description={supplier.name}
        action={<form action={remove}><button type="submit" className="btn-danger">Supprimer</button></form>}
      />
      <SupplierForm supplier={supplier} action={update} cancelHref="/fournisseurs" />
    </div>
  );
}
