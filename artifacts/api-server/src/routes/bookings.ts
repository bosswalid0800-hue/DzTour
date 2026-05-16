import { Router, type IRouter } from "express";
import { db, bookingsTable, listingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateBookingBody, UpdateBookingBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

function formatBooking(b: typeof bookingsTable.$inferSelect) {
  return {
    id: b.id,
    listingId: b.listingId,
    status: b.status,
    checkIn: b.checkIn ?? null,
    checkOut: b.checkOut ?? null,
    guests: b.guests,
    totalPrice: b.totalPrice ? parseFloat(b.totalPrice) : null,
    currency: b.currency,
    notes: b.notes ?? null,
    listingName: b.listingName,
    listingType: b.listingType,
    listingImage: b.listingImage ?? null,
    listingCity: b.listingCity,
    createdAt: b.createdAt.toISOString(),
  };
}

router.get("/bookings", requireAuth, async (req: any, res: any): Promise<void> => {
  const rows = await db.select().from(bookingsTable).where(eq(bookingsTable.userId, req.auth!.userId));
  res.json(rows.map(formatBooking));
});

router.post("/bookings", requireAuth, async (req: any, res: any): Promise<void> => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const d = parsed.data;
  const { totalPrice, currency } = req.body as { totalPrice?: number; currency?: string };
  const [listing] = await db.select().from(listingsTable).where(eq(listingsTable.id, d.listingId)).limit(1);
  if (!listing) { res.status(404).json({ error: "Listing not found" }); return; }
  const [booking] = await db.insert(bookingsTable).values({
    listingId: d.listingId,
    userId: req.auth!.userId,
    checkIn: d.checkIn,
    checkOut: d.checkOut,
    guests: d.guests ?? 1,
    totalPrice: totalPrice ? String(totalPrice) : undefined,
    currency: currency ?? "DZD",
    notes: d.notes,
    listingName: listing.nameEn,
    listingType: listing.type,
    listingImage: listing.imageUrl,
    listingCity: listing.city,
  }).returning();
  res.status(201).json(formatBooking(booking));
});

router.get("/bookings/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
  if (!booking) { res.status(404).json({ error: "Not found" }); return; }
  if (booking.userId !== req.auth!.userId && req.auth!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }
  res.json(formatBooking(booking));
});

router.patch("/bookings/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const parsed = UpdateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
  if (!booking) { res.status(404).json({ error: "Not found" }); return; }
  if (booking.userId !== req.auth!.userId && req.auth!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }
  const { status } = parsed.data;
  const [updated] = await db.update(bookingsTable).set({ ...(status && { status: status as any }), updatedAt: new Date() })
    .where(eq(bookingsTable.id, id)).returning();
  res.json(formatBooking(updated));
});

router.delete("/bookings/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
  if (!booking) { res.status(404).json({ error: "Not found" }); return; }
  if (booking.userId !== req.auth!.userId && req.auth!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }
  await db.delete(bookingsTable).where(eq(bookingsTable.id, id));
  res.status(204).send();
});

export default router;
