import express from "express";
import * as budgetController from "../controllers/budgetController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { validate, budgetSchema } from "../middleware/validationMiddleware.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", budgetController.getBudgets);
router.post("/", validate(budgetSchema), budgetController.setBudget);
router.delete("/:id", budgetController.deleteBudget);

export default router;
