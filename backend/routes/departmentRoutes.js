
import express from "express";

import {
    addDepartment,
    getDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} from "../controllers/departmentController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getDepartments);
router.get("/:id", getDepartmentById);

router.post("/", authorize("Admin"), addDepartment);
router.put("/:id", authorize("Admin"), updateDepartment);
router.delete("/:id", authorize("Admin"), deleteDepartment);

export default router;
