import { PageHeader } from "@/components/PageHeader";
import { GuestForm } from "../GuestForm";
import { createGuest } from "../actions";

export default function NewGuestPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Nouveau client" />
      <GuestForm action={createGuest} cancelHref="/clients" submitLabel="Créer le client" />
    </div>
  );
}
