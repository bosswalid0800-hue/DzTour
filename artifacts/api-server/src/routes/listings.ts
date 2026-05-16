import { Router, type IRouter } from "express";
import { db, listingsTable } from "@workspace/db";
import { eq, and, ilike, gte, lte, sql } from "drizzle-orm";
import { CreateListingBody, GetListingsQueryParams, UpdateListingBody } from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router: IRouter = Router();

function formatListing(l: typeof listingsTable.$inferSelect) {
  return {
    id: l.id,
    businessId: l.businessId ?? null,
    type: l.type,
    nameEn: l.nameEn,
    nameFr: l.nameFr,
    nameAr: l.nameAr,
    descEn: l.descEn ?? undefined,
    descFr: l.descFr ?? undefined,
    descAr: l.descAr ?? undefined,
    city: l.city,
    addressEn: l.addressEn ?? undefined,
    addressFr: l.addressFr ?? undefined,
    addressAr: l.addressAr ?? undefined,
    lat: l.lat ? parseFloat(l.lat) : undefined,
    lng: l.lng ? parseFloat(l.lng) : undefined,
    rating: parseFloat(l.rating ?? "0"),
    reviewCount: l.reviewCount,
    priceFrom: l.pricePerNight ? parseFloat(l.pricePerNight) : null,
    priceTo: l.pricePerDay ? parseFloat(l.pricePerDay) : null,
    currency: l.currency,
    imageUrl: l.imageUrl ?? "",
    images: (l.images as string[]) ?? [],
    phone: l.phone ?? null,
    website: l.website ?? null,
    openingHours: l.openHours ?? null,
    amenities: (l.amenities as string[]) ?? [],
    tags: (l.tags as string[]) ?? [],
    isFeatured: l.isFeatured,
    status: l.status,
    createdAt: l.createdAt.toISOString(),
  };
}

router.get("/listings", async (req: any, res: any): Promise<void> => {
  const parsed = GetListingsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { type, city, q, minRating, maxPrice, featured, page, limit } = parsed.data;
  const conditions = [];
  conditions.push(eq(listingsTable.status, "active"));
  if (type) conditions.push(eq(listingsTable.type, type as any));
  if (city) conditions.push(ilike(listingsTable.city, `%${city}%`));
  if (q) conditions.push(ilike(listingsTable.nameEn, `%${q}%`));
  if (minRating) conditions.push(gte(listingsTable.rating, String(minRating)));
  if (maxPrice) conditions.push(lte(listingsTable.pricePerNight, String(maxPrice)));
  if (featured) conditions.push(eq(listingsTable.isFeatured, true));
  const offset = (page - 1) * limit;
  const [rows, countResult] = await Promise.all([
    db.select().from(listingsTable).where(and(...conditions)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(listingsTable).where(and(...conditions)),
  ]);
  const total = Number(countResult[0]?.count ?? 0);
  res.json({
    data: rows.map(formatListing),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

router.get("/listings/featured", async (_req: any, res: any): Promise<void> => {
  const types = ["hotel", "restaurant", "attraction", "guide"] as const;
  const results = await Promise.all(
    types.map((t) =>
      db.select().from(listingsTable)
        .where(and(eq(listingsTable.type, t), eq(listingsTable.status, "active"), eq(listingsTable.isFeatured, true)))
        .limit(6)
    )
  );
  res.json({
    hotels: results[0].map(formatListing),
    restaurants: results[1].map(formatListing),
    attractions: results[2].map(formatListing),
    guides: results[3].map(formatListing),
  });
});

router.get("/listings/:id", async (req: any, res: any): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const [listing] = await db.select().from(listingsTable).where(eq(listingsTable.id, id)).limit(1);
  if (!listing) { res.status(404).json({ error: "Listing not found" }); return; }
  res.json(formatListing(listing));
});

router.post("/listings", requireAuth, async (req: any, res: any): Promise<void> => {
  const parsed = CreateListingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const d = parsed.data;
  const [listing] = await db.insert(listingsTable).values({
    ownerId: req.auth!.userId,
    type: d.type as any,
    nameEn: d.nameEn,
    nameFr: d.nameFr,
    nameAr: d.nameAr,
    descEn: d.descEn,
    descFr: d.descFr,
    descAr: d.descAr,
    city: d.city,
    addressEn: d.addressEn,
    addressFr: d.addressFr,
    addressAr: d.addressAr,
    lat: d.lat ? String(d.lat) : undefined,
    lng: d.lng ? String(d.lng) : undefined,
    pricePerNight: d.priceFrom ? String(d.priceFrom) : undefined,
    pricePerDay: d.priceTo ? String(d.priceTo) : undefined,
    currency: d.currency ?? "DZD",
    imageUrl: d.imageUrl,
    phone: d.phone,
    website: d.website,
    openHours: d.openingHours,
    amenities: d.amenities ?? [],
    tags: d.tags ?? [],
    status: req.auth!.role === "admin" ? "active" : "pending",
  }).returning();
  res.status(201).json(formatListing(listing));
});

router.put("/listings/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const parsed = UpdateListingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const [existing] = await db.select().from(listingsTable).where(eq(listingsTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  if (existing.ownerId !== req.auth!.userId && req.auth!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }
  const d = parsed.data;
  const { city, tags } = req.body as { city?: string; tags?: string[] };
  const [updated] = await db.update(listingsTable).set({
    ...(d.nameEn && { nameEn: d.nameEn }),
    ...(d.nameFr && { nameFr: d.nameFr }),
    ...(d.nameAr && { nameAr: d.nameAr }),
    ...(d.descEn !== undefined && { descEn: d.descEn }),
    ...(city && { city }),
    ...(d.imageUrl !== undefined && { imageUrl: d.imageUrl }),
    ...(d.priceFrom !== undefined && { pricePerNight: d.priceFrom !== null ? String(d.priceFrom) : undefined }),
    ...(d.amenities && { amenities: d.amenities }),
    ...(tags && { tags }),
    updatedAt: new Date(),
  }).where(eq(listingsTable.id, id)).returning();
  res.json(formatListing(updated));
});

router.delete("/listings/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const [existing] = await db.select().from(listingsTable).where(eq(listingsTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  if (existing.ownerId !== req.auth!.userId && req.auth!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }
  await db.delete(listingsTable).where(eq(listingsTable.id, id));
  res.status(204).send();
});

router.patch("/listings/:id/status", requireRole("admin"), async (req: any, res: any): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const { status } = req.body;
  if (!["active", "inactive", "pending", "rejected"].includes(status)) {
    res.status(400).json({ error: "Invalid status" }); return;
  }
  const [updated] = await db.update(listingsTable).set({ status, updatedAt: new Date() })
    .where(eq(listingsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(formatListing(updated));
});

router.get("/listings/:id/stats", requireAuth, async (req: any, res: any): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const [listing] = await db.select().from(listingsTable).where(eq(listingsTable.id, id)).limit(1);
  if (!listing) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ views: 0, bookings: 0, revenue: 0, rating: parseFloat(listing.rating ?? "0"), reviewCount: listing.reviewCount });
});

export default router;
