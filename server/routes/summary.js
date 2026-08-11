import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { getMonthlySummary, regenerateMonthlySummary } from "../controllers/summaryController.js";

const router = Router();

router.use(requireAuth);

router.get("/monthly", getMonthlySummary);
router.post("/monthly/regenerate", regenerateMonthlySummary);

export default router;
