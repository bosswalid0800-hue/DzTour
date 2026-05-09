import { db, usersTable, listingsTable } from "@workspace/db";
import bcrypt from "bcryptjs";

const LISTINGS = [
  { type: "attraction" as const, nameEn: "Casbah of Algiers", nameFr: "Casbah d'Alger", nameAr: "قصبة الجزائر", city: "Algiers", lat: "36.7832", lng: "3.0579", rating: "4.80", reviewCount: 1243, imageUrl: "/dztour/images/casbah.png", addressEn: "Casbah district, Algiers", tags: ["UNESCO","History","Culture"], descEn: "A UNESCO World Heritage Site, the Casbah is a unique medina perched on a hill overlooking the Bay of Algiers.", openHours: "08:00 - 18:00" },
  { type: "attraction" as const, nameEn: "Timgad Roman Ruins", nameFr: "Ruines Romaines de Timgad", nameAr: "أطلال تيمقاد الرومانية", city: "Batna", lat: "35.4837", lng: "6.1675", rating: "4.90", reviewCount: 892, imageUrl: "/dztour/images/timgad.png", addressEn: "Timgad, Batna Province", tags: ["UNESCO","Roman","History"], descEn: "Founded by Emperor Trajan in 100 AD, Timgad is one of the finest examples of Roman town planning.", openHours: "08:00 - 17:00" },
  { type: "attraction" as const, nameEn: "Tassili n'Ajjer", nameFr: "Tassili n'Ajjer", nameAr: "طاسيلي ناجر", city: "Tamanrasset", lat: "22.7850", lng: "5.5228", rating: "4.90", reviewCount: 764, imageUrl: "/dztour/images/tassili.png", addressEn: "Tassili n'Ajjer National Park", tags: ["UNESCO","Sahara","Rock Art"], descEn: "A UNESCO World Heritage Site containing the world's largest collection of prehistoric rock art.", openHours: "All day" },
  { type: "attraction" as const, nameEn: "Les Grottes Merveilleuses", nameFr: "Les Grottes Merveilleuses", nameAr: "الكهوف الرائعة", city: "Jijel", lat: "36.7395", lng: "5.7424", rating: "4.70", reviewCount: 543, imageUrl: "/dztour/images/bejaia.png", addressEn: "Jijel Province", tags: ["Nature","Caves","Geology"], descEn: "Stunning limestone caves with magnificent stalactite formations along the Mediterranean coast.", openHours: "09:00 - 17:00" },
  { type: "attraction" as const, nameEn: "Constantine Suspended Bridges", nameFr: "Ponts Suspendus de Constantine", nameAr: "جسور قسنطينة المعلقة", city: "Constantine", lat: "36.3650", lng: "6.6147", rating: "4.80", reviewCount: 987, imageUrl: "/dztour/images/constantine.png", addressEn: "Constantine City Center", tags: ["Architecture","Engineering","Scenic"], descEn: "Constantine, the City of Bridges, features spectacular suspension bridges spanning dramatic gorges.", openHours: "Always open" },
  { type: "attraction" as const, nameEn: "Tipaza Roman Ruins", nameFr: "Ruines Romaines de Tipaza", nameAr: "أطلال تيبازة الرومانية", city: "Tipaza", lat: "36.5941", lng: "2.4503", rating: "4.70", reviewCount: 621, imageUrl: "/dztour/images/timgad.png", addressEn: "Tipaza, near Algiers", tags: ["Roman","UNESCO","History"], descEn: "Ancient Roman ruins overlooking the Mediterranean — a UNESCO World Heritage site.", openHours: "08:00 - 17:30" },
  { type: "attraction" as const, nameEn: "M'Zab Valley", nameFr: "Vallée du M'Zab", nameAr: "وادي مزاب", city: "Ghardaia", lat: "32.4908", lng: "3.6744", rating: "4.80", reviewCount: 432, imageUrl: "/dztour/images/ghardaia.png", addressEn: "Ghardaia, M'Zab Valley", tags: ["UNESCO","Berber","Architecture"], descEn: "A UNESCO World Heritage Site featuring remarkable 11th-century Mozabite architecture.", openHours: "08:00 - 17:00" },
  { type: "attraction" as const, nameEn: "Great Mosque of Tlemcen", nameFr: "Grande Mosquée de Tlemcen", nameAr: "جامع منصورة تلمسان", city: "Tlemcen", lat: "34.8828", lng: "-1.3167", rating: "4.60", reviewCount: 389, imageUrl: "/dztour/images/tlemcen.png", addressEn: "Tlemcen City Center", tags: ["Islamic","History","Architecture"], descEn: "One of Algeria's most beautiful mosques, a masterpiece of Andalusian-Islamic architecture.", openHours: "06:00 - 20:00" },
  { type: "restaurant" as const, nameEn: "Le Bey Restaurant", nameFr: "Restaurant Le Bey", nameAr: "مطعم البيك", city: "Algiers", lat: "36.7369", lng: "3.0866", rating: "4.70", reviewCount: 876, imageUrl: "/dztour/images/restaurant1.png", addressEn: "Didouche Mourad Street, Algiers", tags: ["Algerian","Fine Dining","Traditional"], descEn: "Premium Algerian cuisine in a sophisticated setting in the heart of Algiers.", openHours: "12:00 - 23:00", pricePerNight: "3500" },
  { type: "restaurant" as const, nameEn: "La Corniche Seafood", nameFr: "Fruits de Mer La Corniche", nameAr: "مطعم الكورنيش للمأكولات البحرية", city: "Oran", lat: "35.6988", lng: "-0.6346", rating: "4.50", reviewCount: 543, imageUrl: "/dztour/images/restaurant2.png", addressEn: "Corniche Road, Oran", tags: ["Seafood","Mediterranean","View"], descEn: "Exceptional fresh seafood with panoramic views of the Mediterranean.", openHours: "11:00 - 23:00", pricePerNight: "2800" },
  { type: "restaurant" as const, nameEn: "Café El Kantara", nameFr: "Café El Kantara", nameAr: "مقهى القنطرة", city: "Constantine", lat: "36.3634", lng: "6.6147", rating: "4.60", reviewCount: 312, imageUrl: "/dztour/images/restaurant1.png", addressEn: "El Kantara Bridge, Constantine", tags: ["Café","Traditional","Scenic"], descEn: "Traditional Algerian café with breathtaking views of the famous El Kantara bridge.", openHours: "07:00 - 22:00", pricePerNight: "800" },
  { type: "restaurant" as const, nameEn: "Dar El Gourmet Tlemcen", nameFr: "Dar El Gourmet Tlemcen", nameAr: "دار الغورميه تلمسان", city: "Tlemcen", lat: "34.8902", lng: "-1.3153", rating: "4.80", reviewCount: 287, imageUrl: "/dztour/images/restaurant2.png", addressEn: "Old City, Tlemcen", tags: ["Tlemcen Cuisine","Traditional","Riad"], descEn: "Authentic Tlemcen cuisine in a beautifully restored riad.", openHours: "12:00 - 22:00", pricePerNight: "2500" },
  { type: "hotel" as const, nameEn: "Sofitel Algiers Hamma Garden", nameFr: "Sofitel Alger Hamma Garden", nameAr: "سوفيتيل الجزائر حديقة الحامة", city: "Algiers", lat: "36.7545", lng: "3.0626", rating: "4.80", reviewCount: 1124, imageUrl: "/dztour/images/hotel1.png", addressEn: "Hamma, Algiers", tags: ["5-Star","Luxury","Pool"], descEn: "Algiers' finest 5-star hotel with panoramic views over the Bay of Algiers.", openHours: "24h", pricePerNight: "18000" },
  { type: "hotel" as const, nameEn: "Hotel Sheraton Club des Pins", nameFr: "Hôtel Sheraton Club des Pins", nameAr: "فندق شيراتون نادي الصنوبر", city: "Algiers", lat: "36.6993", lng: "2.9541", rating: "4.70", reviewCount: 876, imageUrl: "/dztour/images/hotel2.png", addressEn: "Club des Pins, Algiers", tags: ["5-Star","Beach","Resort"], descEn: "Beachfront luxury resort with private beach, multiple restaurants, and spa facilities.", openHours: "24h", pricePerNight: "16000" },
  { type: "hotel" as const, nameEn: "Hotel Atlantis Oran", nameFr: "Hôtel Atlantis Oran", nameAr: "فندق أتلانتيس وهران", city: "Oran", lat: "35.7012", lng: "-0.6371", rating: "4.50", reviewCount: 543, imageUrl: "/dztour/images/hotel1.png", addressEn: "Seafront, Oran", tags: ["4-Star","Seafront","Modern"], descEn: "Modern 4-star hotel on the Oran seafront with stunning Mediterranean views.", openHours: "24h", pricePerNight: "9500" },
  { type: "hotel" as const, nameEn: "Grand Hotel Constantine", nameFr: "Grand Hôtel Constantine", nameAr: "الفندق الكبير قسنطينة", city: "Constantine", lat: "36.3687", lng: "6.6114", rating: "4.40", reviewCount: 389, imageUrl: "/dztour/images/hotel2.png", addressEn: "City Center, Constantine", tags: ["4-Star","Heritage","Central"], descEn: "A grand historic hotel in the heart of Constantine, overlooking the famous gorges.", openHours: "24h", pricePerNight: "7500" },
  { type: "hotel" as const, nameEn: "Palais des Lions Ghardaia", nameFr: "Palais des Lions Ghardaïa", nameAr: "قصر الأسود غرداية", city: "Ghardaia", lat: "32.4934", lng: "3.6752", rating: "4.60", reviewCount: 198, imageUrl: "/dztour/images/hotel1.png", addressEn: "M'Zab Valley, Ghardaia", tags: ["Desert","Boutique","Cultural"], descEn: "Authentic desert lodge blending traditional Mozabite architecture with modern comfort.", openHours: "24h", pricePerNight: "8000" },
  { type: "guide" as const, nameEn: "Sahara Desert Tour Guide", nameFr: "Guide Tour Désert Sahara", nameAr: "مرشد سياحي صحراء الساحرة", city: "Tamanrasset", lat: "22.7850", lng: "5.5228", rating: "4.90", reviewCount: 312, imageUrl: "/dztour/images/tassili.png", addressEn: "Tamanrasset, South Algeria", tags: ["Sahara","Camping","Tuareg"], descEn: "Expert Tuareg guides for Sahara expeditions, camel treks, and overnight desert camps.", openHours: "By appointment", pricePerNight: "5000" },
  { type: "guide" as const, nameEn: "Algiers History Walking Tour", nameFr: "Visite à Pied Histoire d'Alger", nameAr: "جولة سيرًا تاريخية بالجزائر", city: "Algiers", lat: "36.7832", lng: "3.0579", rating: "4.70", reviewCount: 198, imageUrl: "/dztour/images/casbah.png", addressEn: "Casbah of Algiers", tags: ["History","Walking Tour","Culture"], descEn: "Guided walking tour through the historic Casbah and colonial-era Algiers.", openHours: "09:00 - 17:00", pricePerNight: "2000" },
  { type: "car_rental" as const, nameEn: "Algérie Car Rental", nameFr: "Location de Voiture Algérie", nameAr: "تأجير سيارات الجزائر", city: "Algiers", lat: "36.6910", lng: "3.2151", rating: "4.50", reviewCount: 456, imageUrl: "/dztour/images/hotel1.png", addressEn: "Houari Boumediene Airport, Algiers", tags: ["Airport","Economy","4x4"], descEn: "Wide selection of vehicles from economy cars to 4x4s for desert adventures.", openHours: "06:00 - 22:00", pricePerDay: "3500" },
  { type: "taxi" as const, nameEn: "DzTaxi Express", nameFr: "DzTaxi Express", nameAr: "دي زي تاكسي إكسبريس", city: "Algiers", lat: "36.7369", lng: "3.0866", rating: "4.30", reviewCount: 876, imageUrl: "/dztour/images/hotel2.png", addressEn: "Greater Algiers", tags: ["24/7","Airport","City"], descEn: "Reliable taxi service covering all of Greater Algiers, including airport transfers.", openHours: "24h", pricePerNight: "500" },
  { type: "emergency" as const, nameEn: "Mustapha Pacha Hospital", nameFr: "CHU Mustapha Pacha", nameAr: "مستشفى مصطفى باشا", city: "Algiers", lat: "36.7618", lng: "3.0542", rating: "4.00", reviewCount: 234, imageUrl: "/dztour/images/hotel1.png", addressEn: "Rue Larbi Ben M'hidi, Algiers", tags: ["Hospital","Emergency","24h"], descEn: "Main public teaching hospital with 24/7 emergency services.", openHours: "24h" },
];

async function seed() {
  console.log("Seeding database...");

  const adminHash = await bcrypt.hash("admin123", 12);
  const [admin] = await db.insert(usersTable).values({
    name: "Admin DzTour",
    email: "admin@dztour.dz",
    passwordHash: adminHash,
    role: "admin",
  }).onConflictDoNothing().returning();

  const ownerId = admin?.id;
  if (!ownerId) {
    console.log("Admin already exists. Fetching...");
  }

  let effectiveOwnerId = ownerId;
  if (!effectiveOwnerId) {
    const { db: dbInst, usersTable: ut } = await import("@workspace/db");
    const { eq } = await import("drizzle-orm");
    const rows = await dbInst.select().from(ut).where(eq(ut.email, "admin@dztour.dz")).limit(1);
    effectiveOwnerId = rows[0]?.id;
  }

  if (!effectiveOwnerId) {
    console.error("Could not get admin id"); process.exit(1);
  }

  let count = 0;
  for (const l of LISTINGS) {
    const result = await db.insert(listingsTable).values({
      ownerId: effectiveOwnerId,
      type: l.type,
      nameEn: l.nameEn,
      nameFr: l.nameFr,
      nameAr: l.nameAr,
      descEn: l.descEn,
      city: l.city,
      addressEn: l.addressEn,
      lat: l.lat,
      lng: l.lng,
      rating: l.rating,
      reviewCount: l.reviewCount,
      imageUrl: l.imageUrl,
      tags: l.tags,
      openHours: l.openHours,
      ...(l.pricePerNight ? { pricePerNight: l.pricePerNight } : {}),
      ...(l.pricePerDay ? { pricePerDay: l.pricePerDay } : {}),
      status: "active",
      isFeatured: true,
    }).onConflictDoNothing().returning();
    if (result.length) count++;
  }

  console.log(`Seeded ${count} new listings and admin user (admin@dztour.dz / admin123).`);
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });
