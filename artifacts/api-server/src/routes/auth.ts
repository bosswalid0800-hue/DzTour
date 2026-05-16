import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { RegisterBody, LoginBody } from "@workspace/api-zod";
import { requireAuth, signToken } from "../middlewares/auth.js";
import { getSupabaseAdmin } from "../lib/supabase.js";

const router: IRouter = Router();

router.post("/auth/register", async (req: any, res: any): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const { name, email, password, role } = parsed.data;

  // Optional partner business fields (passed alongside account fields)
  const { business_name, category, phone, whatsapp, city, description } = req.body as {
    business_name?: string;
    category?: string;
    phone?: string;
    whatsapp?: string;
    city?: string;
    description?: string;
  };

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const safeRole = (role === "partner" || role === "admin") ? "partner" : "user";
  const [user] = await db.insert(usersTable).values({ name, email, passwordHash, role: safeRole }).returning();
  const token = signToken({ userId: user.id, role: user.role, email: user.email });

  const sb = getSupabaseAdmin();
  let partner: Record<string, unknown> | null = null;

  if (sb) {
    // 1. Insert into profiles table
    await sb.from("profiles").upsert({
      id: user.id,
      name: user.name,
      email: user.email,
      role: safeRole,
      created_at: user.createdAt.toISOString(),
      updated_at: user.createdAt.toISOString(),
    }, { onConflict: "id" });

    // 2. Auto-create partner row for partner registrations
    if (safeRole === "partner" && business_name) {
      const { data } = await sb.from("partners").insert({
        user_id: user.id,
        business_name,
        category: category || "Other",
        phone: phone || null,
        whatsapp: whatsapp || phone || null,
        email,
        city: city || null,
        description: description || null,
        status: "pending",
      }).select().single();
      partner = data;
    }
  }

  res.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone ?? null,
      avatarUrl: user.avatarUrl ?? null,
      createdAt: user.createdAt.toISOString(),
    },
    partner,
  });
});

router.post("/auth/login", async (req: any, res: any): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { email, password } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }
  const token = signToken({ userId: user.id, role: user.role, email: user.email });
  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone ?? null,
      avatarUrl: user.avatarUrl ?? null,
      createdAt: user.createdAt.toISOString(),
    },
  });
});

router.get("/auth/me", requireAuth, async (req: any, res: any): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.auth!.userId)).limit(1);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone ?? null,
    avatarUrl: user.avatarUrl ?? null,
    createdAt: user.createdAt.toISOString(),
  });
});

export default router;
