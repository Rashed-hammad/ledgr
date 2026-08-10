import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { getNetWorthHistory } from "../controllers/dashboardController.js";

const router = Router();

router.use(requireAuth);

router.get("/net-worth-history", getNetWorthHistory);

export default router;
