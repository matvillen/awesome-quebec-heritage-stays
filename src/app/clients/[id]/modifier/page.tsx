import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { GuestForm } from "../../GuestForm";
import { updateGuest, deleteGuest } from "../../actions";

export default async function EditGuestPage({ params }: { params: { id: string } }) {
  const guest = await db.guest.findUnique({ where: { id: params.id } });
  if (!guest) notFound();

  const update = updateGuest.bind(null, guest.id);
  const remove = deleteGuest.bind(null, guest.id);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Modifier le client"
        description={`${guest.firstName} ${guest.lastName}`}
        action={<form action={remove}><button type="submit" className="btn-danger">Supprimer</button></form>}
      />
      <GuestForm guest={guest} action={update} cancelHref={`/clients/${guest.id}`} />
    </div>
  );
}
