import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { getNetWorthHistory, getCategoryBreakdown } from "../controllers/dashboardController.js";

const router = Router();

router.use(requireAuth);

router.get("/net-worth-history", getNetWorthHistory);
router.get("/category-breakdown", getCategoryBreakdown);

export default router;
