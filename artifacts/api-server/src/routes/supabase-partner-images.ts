import { Router, type IRouter } from "express";
import multer from "multer";
import { getSupabaseAdmin } from "../lib/supabase.js";
import { requireAuth } from "../middlewares/auth.js";
import { logger } from "../lib/logger.js";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const BUCKET = "dztour-images";

/* ── GET /sb/partner-images — list own images ─────────────── */
router.get("/sb/partner-images", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
  const { data, error } = await sb
    .from("partner_images")
    .select("*")
    .eq("user_id", req.auth!.userId)
    .order("created_at", { ascending: false });
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.json(data ?? []);
});

/* ── POST /sb/partner-images — upload + save record ────────── */
router.post(
  "/sb/partner-images",
  requireAuth,
  upload.single("file"),
  async (req: any, res: any): Promise<void> => {
    const sb = getSupabaseAdmin();
    if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }
    if (!req.file) { res.status(400).json({ error: "No file provided" }); return; }

    // Ensure partner profile exists
    const { data: partnerRow } = await sb
      .from("partners")
      .select("id")
      .eq("user_id", req.auth!.userId)
      .single();
    if (!partnerRow) { res.status(404).json({ error: "No partner profile found" }); return; }

    // Upload to storage
    const ext = req.file.originalname.split(".").pop() ?? "jpg";
    const path = `partner-gallery/${req.auth!.userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { data: storageData, error: storageErr } = await sb.storage
      .from(BUCKET)
      .upload(path, req.file.buffer, { contentType: req.file.mimetype, upsert: false });
    if (storageErr) {
      logger.warn({ storageErr }, "Partner image upload to storage failed");
      res.status(500).json({ error: storageErr.message }); return;
    }

    const { data: urlData } = sb.storage.from(BUCKET).getPublicUrl(storageData.path);
    const caption: string = req.body.caption ?? "";
    const is_logo = req.body.is_logo === "true";

    // Insert record
    const { data, error } = await sb.from("partner_images").insert({
      partner_id: partnerRow.id,
      user_id: req.auth!.userId,
      url: urlData.publicUrl,
      path: storageData.path,
      caption,
      is_logo,
    }).select().single();
    if (error) { res.status(500).json({ error: error.message }); return; }

    // If set as logo, update partner.logo too
    if (is_logo) {
      await sb.from("partners")
        .update({ logo: urlData.publicUrl, updated_at: new Date().toISOString() })
        .eq("id", partnerRow.id);
    }

    res.status(201).json(data);
  }
);

/* ── DELETE /sb/partner-images/:id — delete image ──────────── */
router.delete("/sb/partner-images/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }

  const { data: img, error: findErr } = await sb
    .from("partner_images")
    .select("*")
    .eq("id", req.params.id)
    .eq("user_id", req.auth!.userId)
    .single();
  if (findErr || !img) { res.status(404).json({ error: "Image not found" }); return; }

  // Delete from storage
  if (img.path) {
    const { error: storageErr } = await sb.storage.from(BUCKET).remove([img.path]);
    if (storageErr) logger.warn({ storageErr }, "Failed to delete from storage (continuing)");
  }

  // Delete record
  const { error } = await sb.from("partner_images").delete().eq("id", req.params.id);
  if (error) { res.status(500).json({ error: error.message }); return; }

  // If this was the logo, clear partner.logo
  if (img.is_logo) {
    const { data: nextLogo } = await sb
      .from("partner_images")
      .select("url")
      .eq("user_id", req.auth!.userId)
      .eq("is_logo", false)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();
    await sb.from("partners")
      .update({ logo: nextLogo?.url ?? null, updated_at: new Date().toISOString() })
      .eq("user_id", req.auth!.userId);
  }

  res.status(204).send();
});

/* ── PATCH /sb/partner-images/:id/logo — set as logo ────────── */
router.patch("/sb/partner-images/:id/logo", requireAuth, async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }

  const { data: img } = await sb
    .from("partner_images")
    .select("*")
    .eq("id", req.params.id)
    .eq("user_id", req.auth!.userId)
    .single();
  if (!img) { res.status(404).json({ error: "Image not found" }); return; }

  // Clear all existing logos for this user
  await sb.from("partner_images")
    .update({ is_logo: false })
    .eq("user_id", req.auth!.userId);

  // Set this one
  const { data, error } = await sb.from("partner_images")
    .update({ is_logo: true })
    .eq("id", req.params.id)
    .select().single();
  if (error) { res.status(500).json({ error: error.message }); return; }

  // Update partner.logo
  await sb.from("partners")
    .update({ logo: img.url, updated_at: new Date().toISOString() })
    .eq("user_id", req.auth!.userId);

  res.json(data);
});

export default router;
