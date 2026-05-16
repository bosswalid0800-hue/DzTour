import { Router, type IRouter } from "express";
import { db, businessesTable, listingsTable, bookingsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { RegisterBusinessBody } from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router: IRouter = Router();

router.post("/businesses/register", requireAuth, async (req: any, res: any): Promise<void> => {
  const parsed = RegisterBusinessBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const d = parsed.data;
  const { nameEn, nameFr, nameAr, descEn, website } = req.body as {
    nameEn?: string; nameFr?: string; nameAr?: string; descEn?: string; website?: string;
  };
  const [business] = await db.insert(businessesTable).values({
    ownerId: req.auth!.userId,
    nameEn: nameEn ?? d.name,
    nameFr: nameFr ?? d.name,
    nameAr: nameAr ?? d.name,
    descEn: descEn ?? d.description,
    phone: d.phone,
    email: d.email,
    website: website,
    status: "pending",
  }).returning();
  res.status(201).json({
    id: business.id,
    ownerId: business.ownerId,
    nameEn: business.nameEn,
    nameFr: business.nameFr,
    nameAr: business.nameAr,
    status: business.status,
    commissionRate: business.commissionRate,
    createdAt: business.createdAt.toISOString(),
  });
});

router.get("/partner/stats", requireRole("partner", "admin"), async (req: any, res: any): Promise<void> => {
  const listings = await db.select().from(listingsTable).where(eq(listingsTable.ownerId, req.auth!.userId));
  const listingIds = listings.map((l) => l.id);
  let totalBookings = 0;
  let revenue = 0;
  if (listingIds.length > 0) {
    const bookingStats = await db.select({
      count: sql<number>`count(*)`,
      revenue: sql<number>`coalesce(sum(total_price), 0)`,
    }).from(bookingsTable).where(sql`listing_id = ANY(${listingIds})`);
    totalBookings = Number(bookingStats[0]?.count ?? 0);
    revenue = Number(bookingStats[0]?.revenue ?? 0);
  }
  res.json({
    totalListings: listings.length,
    totalBookings,
    revenue,
    pendingBookings: 0,
  });
});

router.get("/partner/listings", requireRole("partner", "admin"), async (req: any, res: any): Promise<void> => {
  const rows = await db.select().from(listingsTable).where(eq(listingsTable.ownerId, req.auth!.userId));
  res.json(rows.map((l) => ({
    id: l.id,
    nameEn: l.nameEn,
    type: l.type,
    city: l.city,
    status: l.status,
    rating: parseFloat(l.rating ?? "0"),
    reviewCount: l.reviewCount,
    imageUrl: l.imageUrl ?? "",
    createdAt: l.createdAt.toISOString(),
  })));
});

router.get("/partner/bookings", requireRole("partner", "admin"), async (req: any, res: any): Promise<void> => {
  const listings = await db.select({ id: listingsTable.id }).from(listingsTable).where(eq(listingsTable.ownerId, req.auth!.userId));
  const listingIds = listings.map((l) => l.id);
  if (listingIds.length === 0) { res.json([]); return; }
  const rows = await db.select().from(bookingsTable).where(sql`listing_id = ANY(${listingIds})`);
  res.json(rows.map((b) => ({
    id: b.id,
    listingId: b.listingId,
    status: b.status,
    checkIn: b.checkIn ?? null,
    checkOut: b.checkOut ?? null,
    guests: b.guests,
    totalPrice: b.totalPrice ? parseFloat(b.totalPrice) : null,
    currency: b.currency,
    listingName: b.listingName,
    listingCity: b.listingCity,
    createdAt: b.createdAt.toISOString(),
  })));
});

router.get("/admin/stats", requireRole("admin"), async (_req: any, res: any): Promise<void> => {
  const [userCount, listingCount, bookingCount, revenueResult] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from((await import("@workspace/db")).usersTable),
    db.select({ count: sql<number>`count(*)` }).from(listingsTable),
    db.select({ count: sql<number>`count(*)` }).from(bookingsTable),
    db.select({ total: sql<number>`coalesce(sum(total_price), 0)` }).from(bookingsTable),
  ]);
  res.json({
    totalUsers: Number(userCount[0]?.count ?? 0),
    totalListings: Number(listingCount[0]?.count ?? 0),
    totalBookings: Number(bookingCount[0]?.count ?? 0),
    totalRevenue: Number(revenueResult[0]?.total ?? 0),
    bookingsByStatus: [],
    listingsByType: [],
  });
});

router.get("/admin/listings", requireRole("admin"), async (_req: any, res: any): Promise<void> => {
  const rows = await db.select().from(listingsTable);
  res.json(rows.map((l) => ({
    id: l.id,
    nameEn: l.nameEn,
    type: l.type,
    city: l.city,
    status: l.status,
    rating: parseFloat(l.rating ?? "0"),
    reviewCount: l.reviewCount,
    imageUrl: l.imageUrl ?? "",
    createdAt: l.createdAt.toISOString(),
  })));
});

router.get("/admin/bookings", requireRole("admin"), async (_req: any, res: any): Promise<void> => {
  const rows = await db.select().from(bookingsTable);
  res.json(rows.map((b) => ({
    id: b.id,
    listingId: b.listingId,
    userId: b.userId,
    status: b.status,
    totalPrice: b.totalPrice ? parseFloat(b.totalPrice) : null,
    currency: b.currency,
    listingName: b.listingName,
    listingCity: b.listingCity,
    createdAt: b.createdAt.toISOString(),
  })));
});

router.get("/admin/businesses", requireRole("admin"), async (_req: any, res: any): Promise<void> => {
  const rows = await db.select().from(businessesTable);
  res.json(rows.map((b) => ({
    id: b.id,
    nameEn: b.nameEn,
    status: b.status,
    ownerId: b.ownerId,
    commissionRate: b.commissionRate,
    createdAt: b.createdAt.toISOString(),
  })));
});

router.get("/admin/users", requireRole("admin"), async (_req: any, res: any): Promise<void> => {
  const { usersTable: ut } = await import("@workspace/db");
  const rows = await db.select().from(ut);
  res.json(rows.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
  })));
});

export default router;
