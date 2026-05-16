import { Router, type IRouter } from "express";
import multer from "multer";
import { getSupabaseAdmin } from "../lib/supabase.js";
import { requireAuth } from "../middlewares/auth.js";
import { logger } from "../lib/logger.js";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const BUCKET = "dztour-images";

async function ensureBucket(sb: ReturnType<typeof getSupabaseAdmin>) {
  if (!sb) return;
  const { data: buckets } = await sb.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === BUCKET);
  if (!exists) {
    await sb.storage.createBucket(BUCKET, { public: true, allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"], fileSizeLimit: 10485760 });
    logger.info({ bucket: BUCKET }, "Supabase Storage bucket created");
  }
}

let bucketReady = false;

router.post("/sb/upload", requireAuth, upload.single("file"), async (req: any, res: any): Promise<void> => {
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }

  if (!req.file) { res.status(400).json({ error: "No file provided" }); return; }

  if (!bucketReady) {
    await ensureBucket(sb);
    bucketReady = true;
  }

  const { folder = "general" } = req.body;
  const ext = req.file.originalname.split(".").pop() ?? "jpg";
  const filename = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { data, error } = await sb.storage
    .from(BUCKET)
    .upload(filename, req.file.buffer, {
      contentType: req.file.mimetype,
      upsert: false,
    });

  if (error) {
    logger.warn({ error }, "Supabase storage upload failed");
    res.status(500).json({ error: error.message });
    return;
  }

  const { data: urlData } = sb.storage.from(BUCKET).getPublicUrl(data.path);
  res.json({ url: urlData.publicUrl, path: data.path });
});

router.delete("/sb/upload/*filePath", requireAuth, async (req: any, res: any): Promise<void> => {
  if (req.auth?.role !== "admin" && req.auth?.role !== "partner") {
    res.status(403).json({ error: "Forbidden" }); return;
  }
  const sb = getSupabaseAdmin();
  if (!sb) { res.status(503).json({ error: "Supabase not configured" }); return; }

  const filePath = (req.params as any).filePath as string;
  const { error } = await sb.storage.from(BUCKET).remove([filePath]);
  if (error) { res.status(500).json({ error: error.message }); return; }
  res.status(204).send();
});

export default router;
