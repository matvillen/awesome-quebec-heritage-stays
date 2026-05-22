"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const NAV = [
  { href: "/", label: "Tableau de bord", icon: "▦" },
  { href: "/proprietes", label: "Propriétés", icon: "⌂" },
  { href: "/reservations", label: "Réservations", icon: "▤" },
  { href: "/clients", label: "Clients", icon: "♛" },
  { href: "/factures", label: "Factures", icon: "₵" },
  { href: "/depenses", label: "Dépenses", icon: "↳" },
  { href: "/fournisseurs", label: "Fournisseurs", icon: "✚" },
  { href: "/entretien", label: "Entretien", icon: "✦" },
  { href: "/personnel", label: "Personnel", icon: "♟" },
  { href: "/inventaire", label: "Inventaire", icon: "▣" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 border-r border-parchment-200 bg-white">
      <div className="border-b border-parchment-200 px-5 py-5">
        <div className="font-serif text-xl font-semibold text-parchment-900">Patrimoine ERP</div>
        <div className="text-xs text-parchment-600 mt-0.5">Hébergements du Québec</div>
      </div>
      <nav className="px-3 py-4 space-y-0.5">
        {NAV.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-forest-700 text-white"
                  : "text-parchment-800 hover:bg-parchment-100"
              )}
            >
              <span className={clsx("w-5 text-center", isActive ? "text-white" : "text-parchment-500")}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-6 mx-3 rounded-md border border-parchment-200 bg-parchment-100 p-3">
        <div className="text-xs font-semibold text-parchment-800">Conseil</div>
        <div className="text-xs text-parchment-600 mt-1">
          Toutes les données sont stockées localement (SQLite). Aucune connexion externe requise.
        </div>
      </div>
    </aside>
  );
}
