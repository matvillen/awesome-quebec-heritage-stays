import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatCAD, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { InvoiceStatusBadge } from "@/components/Badge";
import { markInvoicePaid, markInvoiceSent, cancelInvoice } from "../actions";

export const dynamic = "force-dynamic";

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const invoice = await db.invoice.findUnique({
    where: { id: params.id },
    include: {
      guest: true,
      booking: { include: { property: true } },
      lines: true,
    },
  });
  if (!invoice) notFound();

  const markPaid = markInvoicePaid.bind(null, invoice.id);
  const markSent = markInvoiceSent.bind(null, invoice.id);
  const cancel = cancelInvoice.bind(null, invoice.id);

  return (
    <div>
      <PageHeader
        title={`Facture ${invoice.number}`}
        description={`Émise le ${formatDate(invoice.issuedAt)} · Échéance ${formatDate(invoice.dueAt)}`}
        action={
          invoice.status !== "payée" && invoice.status !== "annulée" ? (
            <div className="flex gap-2">
              {invoice.status === "brouillon" && (
                <form action={markSent}><button className="btn-secondary">Marquer envoyée</button></form>
              )}
              <form action={markPaid} className="flex gap-2">
                <select name="paymentMethod" className="field-input !py-1.5" defaultValue="carte">
                  <option value="carte">Carte</option>
                  <option value="virement">Virement</option>
                  <option value="comptant">Comptant</option>
                  <option value="chèque">Chèque</option>
                </select>
                <button className="btn-primary">Marquer payée</button>
              </form>
              <form action={cancel}><button className="btn-danger">Annuler</button></form>
            </div>
          ) : null
        }
      />

      <div className="card max-w-3xl mx-auto" id="printable-invoice">
        <div className="card-body p-8">
          <div className="flex justify-between items-start mb-8 pb-6 border-b border-parchment-200">
            <div>
              <div className="font-serif text-2xl text-parchment-900">Patrimoine ERP</div>
              <div className="text-sm text-parchment-600 mt-1">Hébergements patrimoniaux du Québec</div>
              <div className="text-xs text-parchment-500 mt-2">TPS : 123456789 RT0001<br />TVQ : 1234567890 TQ0001</div>
            </div>
            <div className="text-right">
              <div className="font-serif text-xl text-parchment-900">FACTURE</div>
              <div className="text-sm font-medium mt-1">{invoice.number}</div>
              <div className="mt-2"><InvoiceStatusBadge status={invoice.status} /></div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <div className="text-xs uppercase tracking-wide text-parchment-600 mb-2">Facturer à</div>
              <div className="font-medium">{invoice.guest.firstName} {invoice.guest.lastName}</div>
              <div className="text-sm text-parchment-700">{invoice.guest.email}</div>
              {invoice.guest.phone && <div className="text-sm text-parchment-700">{invoice.guest.phone}</div>}
              {invoice.guest.city && (
                <div className="text-sm text-parchment-700">{invoice.guest.city}{invoice.guest.province ? `, ${invoice.guest.province}` : ""}{invoice.guest.country !== "Canada" ? `, ${invoice.guest.country}` : ""}</div>
              )}
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-wide text-parchment-600 mb-2">Détails</div>
              <div className="text-sm">Émise : {formatDate(invoice.issuedAt)}</div>
              <div className="text-sm">Échéance : {formatDate(invoice.dueAt)}</div>
              {invoice.booking && (
                <div className="text-sm mt-1">
                  Rés. <Link href={`/reservations/${invoice.booking.id}`} className="text-forest-700 hover:underline">{invoice.booking.reference}</Link>
                </div>
              )}
              {invoice.paidAt && <div className="text-sm text-forest-700 mt-1">Payée : {formatDate(invoice.paidAt)} ({invoice.paymentMethod})</div>}
            </div>
          </div>

          <table className="w-full text-sm mb-6">
            <thead>
              <tr className="border-b-2 border-parchment-300">
                <th className="text-left py-2 text-xs uppercase tracking-wide text-parchment-700">Description</th>
                <th className="text-right py-2 text-xs uppercase tracking-wide text-parchment-700 w-20">Qté</th>
                <th className="text-right py-2 text-xs uppercase tracking-wide text-parchment-700 w-32">Prix unit.</th>
                <th className="text-right py-2 text-xs uppercase tracking-wide text-parchment-700 w-32">Montant</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lines.map((line) => (
                <tr key={line.id} className="border-b border-parchment-100">
                  <td className="py-3">{line.description}</td>
                  <td className="py-3 text-right">{line.quantity}</td>
                  <td className="py-3 text-right">{formatCAD(line.unitPrice)}</td>
                  <td className="py-3 text-right font-medium">{formatCAD(line.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-parchment-700">Sous-total</span>
              <span>{formatCAD(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-parchment-700">TPS (5 %)</span>
              <span>{formatCAD(invoice.tps)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-parchment-700">TVQ (9,975 %)</span>
              <span>{formatCAD(invoice.tvq)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t-2 border-parchment-300 font-semibold">
              <span>Total CAD</span>
              <span className="font-serif text-lg">{formatCAD(invoice.total)}</span>
            </div>
            {invoice.status !== "payée" && (
              <div className="flex justify-between pt-2 text-amber-700 font-medium">
                <span>Solde dû</span>
                <span>{formatCAD(invoice.total - invoice.paidAmount)}</span>
              </div>
            )}
          </div>

          {invoice.notes && (
            <div className="mt-8 pt-6 border-t border-parchment-200">
              <div className="text-xs uppercase tracking-wide text-parchment-600 mb-1">Notes</div>
              <p className="text-sm text-parchment-800 whitespace-pre-line">{invoice.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
