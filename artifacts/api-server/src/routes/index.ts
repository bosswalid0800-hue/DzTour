import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import listingsRouter from "./listings.js";
import reviewsRouter from "./reviews.js";
import bookingsRouter from "./bookings.js";
import favoritesRouter from "./favorites.js";
import businessesRouter from "./businesses.js";
import paymentsRouter from "./payments.js";
import supabasePlacesRouter from "./supabase-places.js";
import supabaseMigrateRouter from "./supabase-migrate.js";
import supabaseStorageRouter from "./supabase-storage.js";
import supabasePartnersRouter from "./supabase-partners.js";
import supabasePartnerImagesRouter from "./supabase-partner-images.js";
import supabaseAdminExtraRouter from "./supabase-admin-extra.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(listingsRouter);
router.use(reviewsRouter);
router.use(bookingsRouter);
router.use(favoritesRouter);
router.use(businessesRouter);
router.use(paymentsRouter);
router.use(supabasePlacesRouter);
router.use(supabaseMigrateRouter);
router.use(supabaseStorageRouter);
router.use(supabasePartnersRouter);
router.use(supabasePartnerImagesRouter);
router.use(supabaseAdminExtraRouter);

export default router;
