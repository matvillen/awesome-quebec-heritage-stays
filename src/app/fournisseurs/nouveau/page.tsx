import { PageHeader } from "@/components/PageHeader";
import { SupplierForm } from "../SupplierForm";
import { createSupplier } from "../actions";

export default function NewSupplierPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Nouveau fournisseur" />
      <SupplierForm action={createSupplier} cancelHref="/fournisseurs" submitLabel="Créer" />
    </div>
  );
}
