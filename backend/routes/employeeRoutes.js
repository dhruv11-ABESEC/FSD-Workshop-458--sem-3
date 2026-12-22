
import express from "express";

import {
    addEmployee,
    getEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
} from "../controllers/employeeController.js";

import {
    protect,
    authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin and Manager can view employees
router.get(
    "/",
    protect,
    authorize("Admin", "Manager"),
    getEmployees
);

router.get(
    "/:id",
    protect,
    authorize("Admin", "Manager"),
    getEmployeeById
);

// Only Admin can add, update and delete
router.post(
    "/",
    protect,
    authorize("Admin"),
    addEmployee
);

router.put(
    "/:id",
    protect,
    authorize("Admin"),
    updateEmployee
);

router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deleteEmployee
);

export default router;
