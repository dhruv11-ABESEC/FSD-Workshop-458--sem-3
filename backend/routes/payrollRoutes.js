
import express from "express";

import {
    addPayroll,
    getPayroll,
    updatePayrollStatus,
    deletePayroll
} from "../controllers/payrollController.js";

import {
    protect,
    authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getPayroll);

router.post(
    "/",
    protect,
    authorize("Admin"),
    addPayroll
);

router.put(
    "/:id/status",
    protect,
    authorize("Admin"),
    updatePayrollStatus
);

router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deletePayroll
);

export default router;
