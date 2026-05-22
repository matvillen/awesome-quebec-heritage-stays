import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const TPS_RATE = 0.05;
const TVQ_RATE = 0.09975;

async function main() {
  console.log("Réinitialisation des données...");
  await db.invoiceLine.deleteMany();
  await db.invoice.deleteMany();
  await db.booking.deleteMany();
  await db.maintenanceTask.deleteMany();
  await db.inventoryItem.deleteMany();
  await db.expense.deleteMany();
  await db.supplier.deleteMany();
  await db.staff.deleteMany();
  await db.guest.deleteMany();
  await db.property.deleteMany();

  console.log("Création des propriétés patrimoniales...");
  const properties = await Promise.all([
    db.property.create({
      data: {
        name: "L'Ancienne École de Saint-Irénée",
        type: "École de rang",
        region: "Charlevoix",
        address: "245 rue Principale",
        city: "Saint-Irénée",
        postalCode: "G0T 1V0",
        yearBuilt: 1898,
        heritageStatus: "Cité",
        capacity: 6,
        bedrooms: 3,
        bathrooms: 1,
        nightlyRate: 225,
        cleaningFee: 85,
        description: "Ancienne école de rang restaurée avec vue sur le fleuve. Poêle à bois d'origine, planchers de pin.",
        amenities: "Wifi,Stationnement,Foyer,Vue sur fleuve,BBQ",
      },
    }),
    db.property.create({
      data: {
        name: "Maison du Gardien — Phare de Pointe-au-Père",
        type: "Maison de phare",
        region: "Bas-Saint-Laurent",
        address: "1034 rue du Phare",
        city: "Rimouski",
        postalCode: "G5M 1L8",
        yearBuilt: 1909,
        heritageStatus: "Classé",
        capacity: 4,
        bedrooms: 2,
        bathrooms: 1,
        nightlyRate: 285,
        cleaningFee: 95,
        description: "Logez là où vivait le gardien du phare. Vue panoramique sur l'estuaire.",
        amenities: "Wifi,Vue mer,Cuisine équipée,Accès phare",
      },
    }),
    db.property.create({
      data: {
        name: "Manoir Seigneurial de Kamouraska",
        type: "Manoir",
        region: "Bas-Saint-Laurent",
        address: "67 avenue Morel",
        city: "Kamouraska",
        postalCode: "G0L 1M0",
        yearBuilt: 1804,
        heritageStatus: "Classé",
        capacity: 10,
        bedrooms: 5,
        bathrooms: 3,
        nightlyRate: 495,
        cleaningFee: 175,
        description: "Manoir seigneurial du XIXe siècle. Bibliothèque, salle à manger pour 12, jardin patrimonial.",
        amenities: "Wifi,Bibliothèque,Foyer,Jardin,Piano,BBQ",
      },
    }),
    db.property.create({
      data: {
        name: "Le Vieux Presbytère de Sainte-Luce",
        type: "Presbytère",
        region: "Bas-Saint-Laurent",
        address: "10 rue de l'Église",
        city: "Sainte-Luce",
        postalCode: "G0K 1P0",
        yearBuilt: 1872,
        heritageStatus: "Cité",
        capacity: 8,
        bedrooms: 4,
        bathrooms: 2,
        nightlyRate: 345,
        cleaningFee: 110,
        description: "Ancien presbytère face au fleuve. Boiseries d'origine, plafonds de 12 pieds.",
        amenities: "Wifi,Foyer,Vue mer,Cuisine équipée",
      },
    }),
    db.property.create({
      data: {
        name: "Moulin à Eau de l'Île-aux-Coudres",
        type: "Moulin",
        region: "Charlevoix",
        address: "247 chemin du Moulin",
        city: "L'Isle-aux-Coudres",
        postalCode: "G0A 3J0",
        yearBuilt: 1825,
        heritageStatus: "Classé",
        capacity: 4,
        bedrooms: 2,
        bathrooms: 1,
        nightlyRate: 265,
        cleaningFee: 90,
        description: "Petit moulin patrimonial transformé en gîte. Mécanisme original visible.",
        amenities: "Wifi,Rivière,Foyer",
      },
    }),
    db.property.create({
      data: {
        name: "Maison Lacroix — Vieille Gaspésie",
        type: "Maison de pêcheur",
        region: "Gaspésie",
        address: "12 rue des Pêcheurs",
        city: "Percé",
        postalCode: "G0C 2L0",
        yearBuilt: 1885,
        heritageStatus: "Reconnu",
        capacity: 5,
        bedrooms: 3,
        bathrooms: 1,
        nightlyRate: 245,
        cleaningFee: 80,
        description: "Maison de pêcheur en bardeaux de cèdre, à 200m du Rocher Percé.",
        amenities: "Wifi,Vue mer,BBQ,Stationnement",
      },
    }),
  ]);

  console.log("Création des clients...");
  const guests = await Promise.all([
    db.guest.create({ data: { firstName: "Marie", lastName: "Tremblay", email: "marie.tremblay@example.com", phone: "418-555-0142", city: "Québec", province: "QC", language: "fr", vip: true } }),
    db.guest.create({ data: { firstName: "Jean-François", lastName: "Bélanger", email: "jf.belanger@example.com", phone: "514-555-0188", city: "Montréal", province: "QC", language: "fr" } }),
    db.guest.create({ data: { firstName: "Sarah", lastName: "Johnson", email: "sarah.j@example.com", phone: "416-555-0173", city: "Toronto", province: "ON", language: "en" } }),
    db.guest.create({ data: { firstName: "Pierre", lastName: "Lavoie", email: "pierre.lavoie@example.com", phone: "418-555-0199", city: "Lévis", province: "QC", language: "fr", vip: true } }),
    db.guest.create({ data: { firstName: "Emma", lastName: "Müller", email: "emma.muller@example.com", phone: "+49-30-555-0142", city: "Berlin", province: "Berlin", country: "Allemagne", language: "en" } }),
    db.guest.create({ data: { firstName: "Robert", lastName: "Côté", email: "rcote@example.com", phone: "819-555-0123", city: "Sherbrooke", province: "QC", language: "fr" } }),
    db.guest.create({ data: { firstName: "Isabelle", lastName: "Roy", email: "isabelle.roy@example.com", phone: "450-555-0166", city: "Laval", province: "QC", language: "fr" } }),
    db.guest.create({ data: { firstName: "Mark", lastName: "Davies", email: "mark.davies@example.com", phone: "+1-617-555-0144", city: "Boston", province: "MA", country: "États-Unis", language: "en" } }),
  ]);

  console.log("Création des fournisseurs...");
  const suppliers = await Promise.all([
    db.supplier.create({ data: { name: "Buanderie Charlevoix Inc.", category: "Buanderie", contactName: "Lucie Bouchard", email: "info@buanderie-cx.qc.ca", phone: "418-555-0211", city: "La Malbaie" } }),
    db.supplier.create({ data: { name: "Toitures Patrimoniales du Bas-Saint-Laurent", category: "Entretien", contactName: "Mario Pelletier", email: "mario@toituresbsl.ca", phone: "418-555-0322", city: "Rimouski" } }),
    db.supplier.create({ data: { name: "Hydro-Québec", category: "Énergie", phone: "1-888-385-7252" } }),
    db.supplier.create({ data: { name: "Ébénisterie d'Antan", category: "Restauration", contactName: "Réjean Gagnon", email: "rejean@ebenisterie-antan.qc.ca", phone: "418-555-0455", city: "Baie-Saint-Paul" } }),
    db.supplier.create({ data: { name: "Assurances Patrimoine QC", category: "Assurance", contactName: "Sophie Lemay", email: "slemay@assurpat.ca", phone: "514-555-0699" } }),
    db.supplier.create({ data: { name: "Maçonnerie de Pierre Vieux-Québec", category: "Entretien", contactName: "Daniel Marchand", phone: "418-555-0788", city: "Québec" } }),
  ]);

  console.log("Création du personnel...");
  await Promise.all([
    db.staff.create({ data: { firstName: "Geneviève", lastName: "Fortin", email: "g.fortin@erp-patrimoine.qc.ca", phone: "418-555-1001", role: "Gestionnaire", hourlyRate: 38 } }),
    db.staff.create({ data: { firstName: "Marc", lastName: "Bergeron", email: "m.bergeron@erp-patrimoine.qc.ca", phone: "418-555-1002", role: "Entretien", hourlyRate: 28 } }),
    db.staff.create({ data: { firstName: "Annie", lastName: "Gauthier", email: "a.gauthier@erp-patrimoine.qc.ca", phone: "418-555-1003", role: "Ménage", hourlyRate: 22 } }),
    db.staff.create({ data: { firstName: "Sylvie", lastName: "Dubois", email: "s.dubois@erp-patrimoine.qc.ca", phone: "418-555-1004", role: "Accueil", hourlyRate: 25 } }),
    db.staff.create({ data: { firstName: "Luc", lastName: "Morin", email: "l.morin@erp-patrimoine.qc.ca", phone: "418-555-1005", role: "Ménage", hourlyRate: 22 } }),
  ]);

  console.log("Création des réservations...");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  function makeBookingData(propertyIdx: number, guestIdx: number, daysFromToday: number, nights: number, ref: string, status: string, source: string) {
    const checkIn = new Date(today);
    checkIn.setDate(checkIn.getDate() + daysFromToday);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + nights);
    const property = properties[propertyIdx];
    const subtotal = property.nightlyRate * nights + property.cleaningFee;
    const taxes = +(subtotal * (TPS_RATE + TVQ_RATE)).toFixed(2);
    const total = +(subtotal + taxes).toFixed(2);
    return {
      reference: ref,
      propertyId: property.id,
      guestId: guests[guestIdx].id,
      checkIn,
      checkOut,
      adults: 2,
      children: 0,
      status,
      source,
      subtotal,
      taxes,
      total,
    };
  }

  const bookings = await Promise.all([
    db.booking.create({ data: makeBookingData(0, 0, -45, 4, "BK-2026-0001", "terminée", "direct") }),
    db.booking.create({ data: makeBookingData(2, 3, -30, 3, "BK-2026-0002", "terminée", "direct") }),
    db.booking.create({ data: makeBookingData(1, 2, -14, 2, "BK-2026-0003", "terminée", "airbnb") }),
    db.booking.create({ data: makeBookingData(3, 5, -7, 5, "BK-2026-0004", "terminée", "direct") }),
    db.booking.create({ data: makeBookingData(5, 4, -2, 3, "BK-2026-0005", "en cours", "booking.com") }),
    db.booking.create({ data: makeBookingData(0, 6, 3, 2, "BK-2026-0006", "confirmée", "direct") }),
    db.booking.create({ data: makeBookingData(4, 7, 10, 4, "BK-2026-0007", "confirmée", "airbnb") }),
    db.booking.create({ data: makeBookingData(2, 0, 20, 7, "BK-2026-0008", "confirmée", "direct") }),
    db.booking.create({ data: makeBookingData(1, 1, 35, 3, "BK-2026-0009", "confirmée", "téléphone") }),
    db.booking.create({ data: makeBookingData(3, 3, 50, 2, "BK-2026-0010", "confirmée", "direct") }),
  ]);

  console.log("Création des factures...");
  for (const booking of bookings.slice(0, 5)) {
    const subtotal = booking.subtotal;
    const tps = +(subtotal * TPS_RATE).toFixed(2);
    const tvq = +(subtotal * TVQ_RATE).toFixed(2);
    const total = +(subtotal + tps + tvq).toFixed(2);
    const isPaid = booking.status === "terminée";
    const dueAt = new Date(booking.checkIn);
    dueAt.setDate(dueAt.getDate() + 14);

    await db.invoice.create({
      data: {
        number: `F-2026-${String(bookings.indexOf(booking) + 1).padStart(4, "0")}`,
        bookingId: booking.id,
        guestId: booking.guestId,
        issuedAt: booking.checkIn,
        dueAt,
        status: isPaid ? "payée" : "envoyée",
        subtotal,
        tps,
        tvq,
        total,
        paidAmount: isPaid ? total : 0,
        paidAt: isPaid ? booking.checkOut : null,
        paymentMethod: isPaid ? "carte" : null,
        lines: {
          create: [
            { description: `Hébergement (${Math.round((booking.checkOut.getTime() - booking.checkIn.getTime()) / (1000 * 60 * 60 * 24))} nuits)`, quantity: 1, unitPrice: subtotal - (properties.find(p => p.id === booking.propertyId)?.cleaningFee ?? 0), amount: subtotal - (properties.find(p => p.id === booking.propertyId)?.cleaningFee ?? 0) },
            { description: "Frais de ménage", quantity: 1, unitPrice: properties.find(p => p.id === booking.propertyId)?.cleaningFee ?? 0, amount: properties.find(p => p.id === booking.propertyId)?.cleaningFee ?? 0 },
          ],
        },
      },
    });
  }

  console.log("Création des dépenses...");
  await Promise.all([
    db.expense.create({ data: { reference: "DEP-2026-0001", supplierId: suppliers[0].id, propertyId: properties[0].id, category: "Buanderie", description: "Service de literie mensuel — janvier", amount: 285, taxes: 42.68, total: 327.68, status: "payée", paidAt: new Date(today.getTime() - 30 * 86400000), incurredAt: new Date(today.getTime() - 35 * 86400000) } }),
    db.expense.create({ data: { reference: "DEP-2026-0002", supplierId: suppliers[1].id, propertyId: properties[2].id, category: "Entretien", description: "Réparation toiture en ardoise (urgence)", amount: 3850, taxes: 576.74, total: 4426.74, status: "payée", paidAt: new Date(today.getTime() - 20 * 86400000), incurredAt: new Date(today.getTime() - 25 * 86400000) } }),
    db.expense.create({ data: { reference: "DEP-2026-0003", supplierId: suppliers[2].id, category: "Services publics", description: "Électricité — toutes propriétés (mensuel)", amount: 1240, taxes: 0, total: 1240, status: "payée", paidAt: new Date(today.getTime() - 15 * 86400000), incurredAt: new Date(today.getTime() - 20 * 86400000) } }),
    db.expense.create({ data: { reference: "DEP-2026-0004", supplierId: suppliers[3].id, propertyId: properties[3].id, category: "Restauration", description: "Restauration boiseries — salle à manger", amount: 2100, taxes: 314.48, total: 2414.48, status: "à payer", incurredAt: new Date(today.getTime() - 5 * 86400000) } }),
    db.expense.create({ data: { reference: "DEP-2026-0005", supplierId: suppliers[4].id, category: "Assurance", description: "Prime trimestrielle assurance patrimoine", amount: 4250, taxes: 382.5, total: 4632.5, status: "à payer", incurredAt: new Date(today.getTime() - 3 * 86400000) } }),
  ]);

  console.log("Création des tâches d'entretien...");
  await Promise.all([
    db.maintenanceTask.create({ data: { propertyId: properties[0].id, title: "Inspection annuelle des poutres", category: "Boiserie", priority: "haute", status: "à faire", estimatedCost: 450, scheduledFor: new Date(today.getTime() + 14 * 86400000) } }),
    db.maintenanceTask.create({ data: { propertyId: properties[1].id, title: "Calfeutrage des fenêtres avant l'hiver", category: "Saisonnier", priority: "normale", status: "à faire", estimatedCost: 280, scheduledFor: new Date(today.getTime() + 30 * 86400000) } }),
    db.maintenanceTask.create({ data: { propertyId: properties[2].id, title: "Réparation toiture en ardoise", category: "Toiture", priority: "urgente", status: "terminée", estimatedCost: 3500, actualCost: 3850, completedAt: new Date(today.getTime() - 20 * 86400000) } }),
    db.maintenanceTask.create({ data: { propertyId: properties[3].id, title: "Vérification système électrique", category: "Électricité", priority: "normale", status: "en cours", estimatedCost: 650, scheduledFor: new Date(today.getTime() - 2 * 86400000) } }),
    db.maintenanceTask.create({ data: { propertyId: properties[4].id, title: "Entretien mécanisme du moulin", category: "Saisonnier", priority: "haute", status: "à faire", estimatedCost: 1200, scheduledFor: new Date(today.getTime() + 7 * 86400000) } }),
    db.maintenanceTask.create({ data: { propertyId: properties[5].id, title: "Remplacement bardeaux de cèdre", category: "Toiture", priority: "normale", status: "à faire", estimatedCost: 2400, scheduledFor: new Date(today.getTime() + 45 * 86400000) } }),
    db.maintenanceTask.create({ data: { propertyId: properties[0].id, title: "Ramonage du poêle à bois", category: "Saisonnier", priority: "haute", status: "à faire", estimatedCost: 180, scheduledFor: new Date(today.getTime() + 21 * 86400000) } }),
  ]);

  console.log("Création de l'inventaire...");
  await Promise.all([
    db.inventoryItem.create({ data: { propertyId: properties[0].id, name: "Draps Queen blanc", category: "Literie", quantity: 12, reorderAt: 6, unitCost: 45 } }),
    db.inventoryItem.create({ data: { propertyId: properties[0].id, name: "Serviettes de bain", category: "Salle de bain", quantity: 24, reorderAt: 12, unitCost: 18 } }),
    db.inventoryItem.create({ data: { propertyId: properties[1].id, name: "Draps Queen blanc", category: "Literie", quantity: 8, reorderAt: 6, unitCost: 45 } }),
    db.inventoryItem.create({ data: { propertyId: properties[2].id, name: "Draps King", category: "Literie", quantity: 4, reorderAt: 4, unitCost: 65 } }),
    db.inventoryItem.create({ data: { propertyId: properties[2].id, name: "Vaisselle complète (12 pers.)", category: "Cuisine", quantity: 2, reorderAt: 1, unitCost: 220 } }),
    db.inventoryItem.create({ data: { propertyId: null, name: "Savon main artisanal", category: "Consommables", quantity: 48, reorderAt: 20, unitCost: 4.5 } }),
    db.inventoryItem.create({ data: { propertyId: null, name: "Bois de chauffage (corde)", category: "Consommables", quantity: 3, reorderAt: 2, unitCost: 125 } }),
    db.inventoryItem.create({ data: { propertyId: properties[3].id, name: "Oreillers plumes", category: "Literie", quantity: 16, reorderAt: 8, unitCost: 35 } }),
  ]);

  console.log("✓ Données initiales chargées.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
