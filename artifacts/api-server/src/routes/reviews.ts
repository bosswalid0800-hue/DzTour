import { Router, type IRouter } from "express";
import { db, reviewsTable, usersTable, listingsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { CreateReviewBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/listings/:id/reviews", async (req: any, res: any): Promise<void> => {
  const listingId = parseInt(req.params.id);
  if (isNaN(listingId)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const rows = await db
    .select({
      id: reviewsTable.id,
      rating: reviewsTable.rating,
      comment: reviewsTable.comment,
      createdAt: reviewsTable.createdAt,
      userId: reviewsTable.userId,
      userName: usersTable.name,
      userAvatar: usersTable.avatarUrl,
    })
    .from(reviewsTable)
    .leftJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
    .where(eq(reviewsTable.listingId, listingId));
  res.json(rows.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment ?? null,
    createdAt: r.createdAt.toISOString(),
    user: { id: r.userId, name: r.userName ?? "Anonymous", avatarUrl: r.userAvatar ?? null },
  })));
});

router.post("/listings/:id/reviews", requireAuth, async (req: any, res: any): Promise<void> => {
  const listingId = parseInt(req.params.id);
  if (isNaN(listingId)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const existing = await db.select().from(reviewsTable)
    .where(and(eq(reviewsTable.listingId, listingId), eq(reviewsTable.userId, req.auth!.userId)))
    .limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Already reviewed" }); return;
  }
  const [review] = await db.insert(reviewsTable).values({
    listingId,
    userId: req.auth!.userId,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  }).returning();
  const stats = await db.select({
    avg: sql<string>`avg(rating)`,
    count: sql<number>`count(*)`,
  }).from(reviewsTable).where(eq(reviewsTable.listingId, listingId));
  await db.update(listingsTable).set({
    rating: String(parseFloat(stats[0].avg ?? "0").toFixed(2)),
    reviewCount: Number(stats[0].count),
    updatedAt: new Date(),
  }).where(eq(listingsTable.id, listingId));
  res.status(201).json({ id: review.id, rating: review.rating, comment: review.comment ?? null, createdAt: review.createdAt.toISOString() });
});

router.delete("/listings/:listingId/reviews/:reviewId", requireAuth, async (req: any, res: any): Promise<void> => {
  const reviewId = parseInt(req.params.reviewId);
  if (isNaN(reviewId)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const [review] = await db.select().from(reviewsTable).where(eq(reviewsTable.id, reviewId)).limit(1);
  if (!review) { res.status(404).json({ error: "Not found" }); return; }
  if (review.userId !== req.auth!.userId && req.auth!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }
  await db.delete(reviewsTable).where(eq(reviewsTable.id, reviewId));
  res.status(204).send();
});

export default router;
