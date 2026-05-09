import { Router, type IRouter } from "express";
import { db, favoritesTable, listingsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/favorites", requireAuth, async (req: any, res: any): Promise<void> => {
  const rows = await db
    .select({
      id: favoritesTable.id,
      listingId: favoritesTable.listingId,
      createdAt: favoritesTable.createdAt,
      nameEn: listingsTable.nameEn,
      nameFr: listingsTable.nameFr,
      nameAr: listingsTable.nameAr,
      type: listingsTable.type,
      city: listingsTable.city,
      imageUrl: listingsTable.imageUrl,
      rating: listingsTable.rating,
    })
    .from(favoritesTable)
    .leftJoin(listingsTable, eq(favoritesTable.listingId, listingsTable.id))
    .where(eq(favoritesTable.userId, req.auth!.userId));
  res.json(rows.map((r) => ({
    id: r.id,
    listingId: r.listingId,
    createdAt: r.createdAt.toISOString(),
    listing: {
      nameEn: r.nameEn ?? "",
      nameFr: r.nameFr ?? "",
      nameAr: r.nameAr ?? "",
      type: r.type ?? "",
      city: r.city ?? "",
      imageUrl: r.imageUrl ?? "",
      rating: r.rating ? parseFloat(r.rating) : 0,
    },
  })));
});

router.post("/favorites/:listingId", requireAuth, async (req: any, res: any): Promise<void> => {
  const listingId = parseInt(req.params.listingId);
  if (isNaN(listingId)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const existing = await db.select().from(favoritesTable)
    .where(and(eq(favoritesTable.userId, req.auth!.userId), eq(favoritesTable.listingId, listingId)))
    .limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Already in favorites" }); return;
  }
  const [fav] = await db.insert(favoritesTable).values({ userId: req.auth!.userId, listingId }).returning();
  res.status(201).json({ id: fav.id, listingId: fav.listingId, createdAt: fav.createdAt.toISOString() });
});

router.delete("/favorites/:listingId", requireAuth, async (req: any, res: any): Promise<void> => {
  const listingId = parseInt(req.params.listingId);
  if (isNaN(listingId)) { res.status(400).json({ error: "Invalid ID" }); return; }
  await db.delete(favoritesTable).where(
    and(eq(favoritesTable.userId, req.auth!.userId), eq(favoritesTable.listingId, listingId))
  );
  res.status(204).send();
});

export default router;
