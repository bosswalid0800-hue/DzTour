import { Router, type IRouter } from "express";
import { db, paymentsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

function formatPayment(p: typeof paymentsTable.$inferSelect) {
  return {
    id: p.id,
    userId: p.userId,
    name: p.name,
    email: p.email,
    planId: p.planId,
    planName: p.planName,
    amount: parseFloat(p.amount),
    currency: p.currency,
    method: p.method,
    transactionRef: p.transactionRef,
    status: p.status,
    notes: p.notes ?? null,
    adminNote: p.adminNote ?? null,
    createdAt: p.createdAt.toISOString(),
  };
}

router.post("/payments", async (req: any, res: any): Promise<void> => {
  const { name, email, planId, planName, amount, currency, method, transactionRef, notes } = req.body;
  if (!name || !email || !planId || !planName || !amount || !method || !transactionRef) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  if (!["baridimob", "ccp", "edahabia", "bank_transfer"].includes(method)) {
    res.status(400).json({ error: "Invalid payment method" });
    return;
  }
  const [payment] = await db.insert(paymentsTable).values({
    userId: req.auth?.userId ?? null,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    planId: String(planId),
    planName: String(planName),
    amount: String(parseFloat(amount)),
    currency: String(currency ?? "DZD"),
    method: method as any,
    transactionRef: String(transactionRef).trim(),
    notes: notes ? String(notes).trim() : null,
  }).returning();
  res.status(201).json(formatPayment(payment));
});

router.get("/payments", requireAuth, async (req: any, res: any): Promise<void> => {
  const rows = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.userId, req.auth!.userId))
    .orderBy(desc(paymentsTable.createdAt));
  res.json(rows.map(formatPayment));
});

router.get("/admin/payments", requireAuth, async (req: any, res: any): Promise<void> => {
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const rows = await db
    .select()
    .from(paymentsTable)
    .orderBy(desc(paymentsTable.createdAt));
  res.json(rows.map(formatPayment));
});

router.patch("/admin/payments/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  if (req.auth!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const { status, adminNote } = req.body;
  if (!["pending", "confirmed", "rejected"].includes(status)) {
    res.status(400).json({ error: "Invalid status" }); return;
  }
  const [payment] = await db
    .update(paymentsTable)
    .set({ status: status as any, adminNote: adminNote ?? null, updatedAt: new Date() })
    .where(eq(paymentsTable.id, id))
    .returning();
  if (!payment) { res.status(404).json({ error: "Not found" }); return; }
  res.json(formatPayment(payment));
});

export default router;
