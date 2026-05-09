import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import listingsRouter from "./listings.js";
import reviewsRouter from "./reviews.js";
import bookingsRouter from "./bookings.js";
import favoritesRouter from "./favorites.js";
import businessesRouter from "./businesses.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(listingsRouter);
router.use(reviewsRouter);
router.use(bookingsRouter);
router.use(favoritesRouter);
router.use(businessesRouter);

export default router;
