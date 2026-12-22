
import express from "express";

import {
    applyLeave,
    getLeaves,
    updateLeaveStatus,
    deleteLeave
} from "../controllers/leaveController.js";

import {
    protect,
    authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getLeaves);

router.post("/", protect, authorize("Employee"), applyLeave);

router.put(
    "/:id/status",
    protect,
    authorize("Admin", "Manager"),
    updateLeaveStatus
);

router.delete("/", protect, authorize("Admin"), (req, res) => {
    res.status(400).json({
        message: "Please provide a leave ID"
    });
});

router.delete("/:id", protect, deleteLeave);

export default router;
