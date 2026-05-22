"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { nextBookingReference, nextInvoiceNumber } from "@/lib/ids";
import { TPS_RATE, TVQ_RATE, nightsBetween } from "@/lib/format";

const BookingSchema = z.object({
  propertyId: z.string().min(1),
  guestId: z.string().min(1),
  checkIn: z.string().min(1),
  checkOut: z.string().min(1),
  adults: z.coerce.number().int().min(1),
  children: z.coerce.number().int().min(0),
  status: z.string().min(1),
  source: z.string().min(1),
  notes: z.string().optional().nullable(),
});

async function computeTotals(propertyId: string, checkIn: Date, checkOut: Date) {
  const property = await db.property.findUnique({ where: { id: propertyId } });
  if (!property) throw new Error("Propriété introuvable");
  const nights = nightsBetween(checkIn, checkOut);
  const subtotal = property.nightlyRate * nights + property.cleaningFee;
  const taxes = +(subtotal * (TPS_RATE + TVQ_RATE)).toFixed(2);
  const total = +(subtotal + taxes).toFixed(2);
  return { subtotal, taxes, total, nights, property };
}

export async function createBooking(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parsed = BookingSchema.parse({ ...raw, notes: raw.notes || null });
  const checkIn = new Date(parsed.checkIn);
  const checkOut = new Date(parsed.checkOut);

  if (checkOut <= checkIn) {
    throw new Error("La date de départ doit être après l'arrivée.");
  }

  const conflict = await db.booking.findFirst({
    where: {
      propertyId: parsed.propertyId,
      status: { notIn: ["annulée"] },
      AND: [
        { checkIn: { lt: checkOut } },
        { checkOut: { gt: checkIn } },
      ],
    },
  });
  if (conflict) {
    throw new Error(`Conflit de réservation avec ${conflict.reference}.`);
  }

  const { subtotal, taxes, total } = await computeTotals(parsed.propertyId, checkIn, checkOut);
  const reference = await nextBookingReference();

  const created = await db.booking.create({
    data: {
      reference,
      propertyId: parsed.propertyId,
      guestId: parsed.guestId,
      checkIn,
      checkOut,
      adults: parsed.adults,
      children: parsed.children,
      status: parsed.status,
      source: parsed.source,
      subtotal,
      taxes,
      total,
      notes: parsed.notes,
    },
  });

  revalidatePath("/reservations");
  revalidatePath("/");
  redirect(`/reservations/${created.id}`);
}

export async function updateBookingStatus(id: string, status: string) {
  await db.booking.update({ where: { id }, data: { status } });
  revalidatePath("/reservations");
  revalidatePath(`/reservations/${id}`);
  revalidatePath("/");
}

export async function cancelBooking(id: string) {
  await db.booking.update({ where: { id }, data: { status: "annulée" } });
  revalidatePath("/reservations");
  revalidatePath(`/reservations/${id}`);
  revalidatePath("/");
  redirect("/reservations");
}

export async function generateInvoiceForBooking(bookingId: string) {
  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: { property: true },
  });
  if (!booking) throw new Error("Réservation introuvable");

  const existing = await db.invoice.findFirst({ where: { bookingId } });
  if (existing) {
    redirect(`/factures/${existing.id}`);
  }

  const subtotal = booking.subtotal;
  const tps = +(subtotal * TPS_RATE).toFixed(2);
  const tvq = +(subtotal * TVQ_RATE).toFixed(2);
  const total = +(subtotal + tps + tvq).toFixed(2);
  const number = await nextInvoiceNumber();
  const dueAt = new Date(booking.checkIn);
  dueAt.setDate(dueAt.getDate() + 14);
  const nights = nightsBetween(booking.checkIn, booking.checkOut);
  const lodging = booking.property.nightlyRate * nights;

  const invoice = await db.invoice.create({
    data: {
      number,
      bookingId,
      guestId: booking.guestId,
      issuedAt: new Date(),
      dueAt,
      status: "envoyée",
      subtotal,
      tps,
      tvq,
      total,
      lines: {
        create: [
          { description: `Hébergement — ${booking.property.name} (${nights} nuit${nights > 1 ? "s" : ""})`, quantity: nights, unitPrice: booking.property.nightlyRate, amount: lodging },
          ...(booking.property.cleaningFee > 0 ? [{ description: "Frais de ménage", quantity: 1, unitPrice: booking.property.cleaningFee, amount: booking.property.cleaningFee }] : []),
        ],
      },
    },
  });

  revalidatePath("/factures");
  revalidatePath(`/reservations/${bookingId}`);
  redirect(`/factures/${invoice.id}`);
}
