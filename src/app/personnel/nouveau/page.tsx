import { PageHeader } from "@/components/PageHeader";
import { StaffForm } from "../StaffForm";
import { createStaff } from "../actions";

export default function NewStaffPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Nouvel employé" />
      <StaffForm action={createStaff} cancelHref="/personnel" submitLabel="Créer" />
    </div>
  );
}
