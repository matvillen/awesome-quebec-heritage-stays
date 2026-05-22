import Link from "next/link";
import { db } from "@/lib/db";
import { formatCAD } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { adjustQuantity, deleteItem } from "./actions";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const items = await db.inventoryItem.findMany({
    include: { property: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  const totalValue = items.reduce((sum, i) => sum + i.quantity * (i.unitCost ?? 0), 0);
  const lowCount = items.filter(i => i.quantity <= i.reorderAt).length;

  return (
    <div>
      <PageHeader
        title="Inventaire"
        description={`${items.length} articles · Valeur estimée ${formatCAD(totalValue)} · ${lowCount} à réapprovisionner`}
        action={{ href: "/inventaire/nouveau", label: "+ Nouvel article" }}
      />

      {items.length === 0 ? (
        <EmptyState title="Aucun article" action={{ href: "/inventaire/nouveau", label: "Ajouter" }} />
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Catégorie</th>
                <th>Propriété</th>
                <th>Quantité</th>
                <th>Seuil</th>
                <th>Coût unitaire</th>
                <th>Ajuster</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const low = item.quantity <= item.reorderAt;
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="font-medium">{item.name}</div>
                      {item.location && <div className="text-xs text-parchment-500">{item.location}</div>}
                    </td>
                    <td><Badge tone="blue">{item.category}</Badge></td>
                    <td className="text-parchment-700">{item.property?.name ?? <span className="italic text-parchment-500">général</span>}</td>
                    <td>
                      <span className={low ? "font-bold text-amber-700" : "font-medium"}>{item.quantity}</span>
                      {low && <Badge tone="amber">À recommander</Badge>}
                    </td>
                    <td className="text-parchment-600">{item.reorderAt}</td>
                    <td>{item.unitCost ? formatCAD(item.unitCost) : "—"}</td>
                    <td>
                      <div className="flex gap-1">
                        <form action={adjustQuantity.bind(null, item.id)}>
                          <input type="hidden" name="delta" value="-1" />
                          <button className="btn btn-secondary !px-2 !py-1 text-xs">−1</button>
                        </form>
                        <form action={adjustQuantity.bind(null, item.id)}>
                          <input type="hidden" name="delta" value="1" />
                          <button className="btn btn-secondary !px-2 !py-1 text-xs">+1</button>
                        </form>
                        <form action={adjustQuantity.bind(null, item.id)}>
                          <input type="hidden" name="delta" value="10" />
                          <button className="btn btn-secondary !px-2 !py-1 text-xs">+10</button>
                        </form>
                      </div>
                    </td>
                    <td>
                      <form action={deleteItem.bind(null, item.id)}>
                        <button className="text-xs text-red-700 hover:underline">Supprimer</button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
