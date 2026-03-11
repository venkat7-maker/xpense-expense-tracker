import express from "express";
import * as expenseController from "../controllers/expenseController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { validate, expenseSchema } from "../middleware/validationMiddleware.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", expenseController.getExpenses);
router.get("/export", expenseController.exportExpenses);
router.get("/:id", expenseController.getExpenseById);
router.post("/", validate(expenseSchema), expenseController.createExpense);
router.put("/:id", validate(expenseSchema), expenseController.updateExpense);
router.delete("/:id", expenseController.deleteExpense);

export default router;
