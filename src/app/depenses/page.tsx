import Link from "next/link";
import { db } from "@/lib/db";
import { formatCAD, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { ExpenseStatusBadge, Badge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { markExpensePaid } from "./actions";

export const dynamic = "force-dynamic";

export default async function ExpensesPage({ searchParams }: { searchParams: { status?: string } }) {
  const where = searchParams.status ? { status: searchParams.status } : {};
  const expenses = await db.expense.findMany({
    where,
    include: { supplier: true },
    orderBy: { incurredAt: "desc" },
  });

  const [paidAgg, dueAgg] = await Promise.all([
    db.expense.aggregate({ _sum: { total: true }, where: { status: "payée" } }),
    db.expense.aggregate({ _sum: { total: true }, _count: true, where: { status: "à payer" } }),
  ]);

  return (
    <div>
      <PageHeader
        title="Dépenses"
        description={`Décaissé : ${formatCAD(paidAgg._sum.total ?? 0)} · À payer : ${formatCAD(dueAgg._sum.total ?? 0)} (${dueAgg._count})`}
        action={{ href: "/depenses/nouvelle", label: "+ Nouvelle dépense" }}
      />

      <div className="flex flex-wrap gap-2 mb-4">
        <Link href="/depenses" className={`btn ${!searchParams.status ? "btn-primary" : "btn-secondary"}`}>Toutes</Link>
        <Link href="/depenses?status=à payer" className={`btn ${searchParams.status === "à payer" ? "btn-primary" : "btn-secondary"}`}>À payer</Link>
        <Link href="/depenses?status=payée" className={`btn ${searchParams.status === "payée" ? "btn-primary" : "btn-secondary"}`}>Payées</Link>
      </div>

      {expenses.length === 0 ? (
        <EmptyState title="Aucune dépense" action={{ href: "/depenses/nouvelle", label: "Ajouter une dépense" }} />
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Fournisseur</th>
                <th>Description</th>
                <th>Catégorie</th>
                <th>Date</th>
                <th>Total</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id}>
                  <td className="font-medium">{e.reference}</td>
                  <td><Link href={`/fournisseurs/${e.supplier.id}/modifier`} className="text-forest-700 hover:underline">{e.supplier.name}</Link></td>
                  <td className="text-parchment-700">{e.description}</td>
                  <td><Badge tone="blue">{e.category}</Badge></td>
                  <td className="text-parchment-700 text-xs">{formatDate(e.incurredAt)}</td>
                  <td className="font-medium">{formatCAD(e.total)}</td>
                  <td><ExpenseStatusBadge status={e.status} /></td>
                  <td>
                    {e.status === "à payer" && (
                      <form action={markExpensePaid.bind(null, e.id)}>
                        <button className="text-xs text-forest-700 hover:underline">Marquer payée</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
