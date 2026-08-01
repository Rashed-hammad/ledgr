import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  listAccounts,
  createAccount,
  updateAccount,
  archiveAccount,
  unarchiveAccount,
} from "../controllers/accountController.js";

const router = Router();

router.use(requireAuth);

router.get("/", listAccounts);
router.post("/", createAccount);
router.put("/:id", updateAccount);
router.patch("/:id/archive", archiveAccount);
router.patch("/:id/unarchive", unarchiveAccount);

export default router;
