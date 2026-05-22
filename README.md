# Patrimoine ERP — Hébergements patrimoniaux du Québec

ERP sur mesure pour la gestion d'un portefeuille d'hébergements patrimoniaux au
Québec : écoles de rang, maisons de phare, manoirs, presbytères, moulins,
maisons ancestrales. Conçu pour les opérateurs qui combinent rénovation
patrimoniale et hospitalité.

## Modules

| Module | Description |
|---|---|
| **Tableau de bord** | Revenus, dépenses, marge nette, arrivées à venir, entretien en cours, inventaire à réapprovisionner |
| **Propriétés** | Fiche complète par hébergement (capacité, statut patrimonial, tarif, commodités) |
| **Réservations** | Création, suivi, calcul automatique des taxes TPS/TVQ, détection de conflit de dates |
| **Clients** | Fichier client avec historique, VIP, langue préférée |
| **Factures** | Génération depuis les réservations, paiement, suivi du solde dû |
| **Dépenses** | Saisie des dépenses par fournisseur et propriété, statut de paiement |
| **Fournisseurs** | Carnet de fournisseurs par catégorie (entretien, restauration, énergie, etc.) |
| **Entretien** | Tâches d'entretien patrimonial avec priorité, coût estimé / réel |
| **Personnel** | Employés et taux horaires |
| **Inventaire** | Stock par propriété ou général, alertes de réapprovisionnement |

## Démarrage

```bash
npm install
npm run db:reset    # crée la base SQLite et insère les données de démonstration
npm run dev         # http://localhost:3000
```

## Stack technique

- **Next.js 14** (App Router) + **TypeScript**
- **Prisma** ORM + **SQLite** (fichier local, aucune dépendance externe)
- **Tailwind CSS** + composants maison
- **Server Actions** pour toutes les mutations
- **Zod** pour la validation
- Calcul automatique des taxes québécoises (TPS 5 %, TVQ 9,975 %)

## Données de démonstration

Le seed (`npm run db:seed`) charge :
- 6 propriétés patrimoniales (Charlevoix, Bas-Saint-Laurent, Gaspésie)
- 8 clients, 6 fournisseurs, 5 employés
- 10 réservations (passées, en cours, à venir)
- 5 factures, 5 dépenses, 7 tâches d'entretien, 8 articles d'inventaire

## Scripts

```bash
npm run dev        # serveur de développement
npm run build      # build de production (génère le client Prisma)
npm run start      # serveur de production
npm run db:push    # synchronise le schéma Prisma sans migration
npm run db:seed    # insère les données de démonstration
npm run db:reset   # réinitialise et reseed la base
```
