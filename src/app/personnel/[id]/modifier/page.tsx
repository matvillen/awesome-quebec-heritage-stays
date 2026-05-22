import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { StaffForm } from "../../StaffForm";
import { updateStaff, deleteStaff } from "../../actions";

export default async function EditStaffPage({ params }: { params: { id: string } }) {
  const staff = await db.staff.findUnique({ where: { id: params.id } });
  if (!staff) notFound();

  const update = updateStaff.bind(null, staff.id);
  const remove = deleteStaff.bind(null, staff.id);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Modifier l'employé"
        description={`${staff.firstName} ${staff.lastName}`}
        action={<form action={remove}><button className="btn-danger">Supprimer</button></form>}
      />
      <StaffForm staff={staff} action={update} cancelHref="/personnel" />
    </div>
  );
}
