
import Department from "../models/Department.js";
import Employee from "../models/Employee.js";

export const addDepartment = async (req, res) => {
    try {
        const department = await Department.create(req.body);

        res.status(201).json({
            message: "Department added successfully",
            department
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const getDepartments = async (req, res) => {
    try {
        const departments = await Department.find()
            .populate("manager", "name email")
            .sort({ createdAt: -1 });

        res.json(departments);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export const getDepartmentById = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id)
            .populate("manager", "name email");

        if (!department) {
            return res.status(404).json({
                message: "Department not found"
            });
        }

        const employees = await Employee.find({
            department: department._id
        });

        res.json({
            department,
            employees
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export const updateDepartment = async (req, res) => {
    try {
        const department = await Department.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!department) {
            return res.status(404).json({
                message: "Department not found"
            });
        }

        res.json({
            message: "Department updated successfully",
            department
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const deleteDepartment = async (req, res) => {
    try {
        const employeeCount = await Employee.countDocuments({
            department: req.params.id
        });

        if (employeeCount > 0) {
            return res.status(400).json({
                message: "Remove or reassign department employees first"
            });
        }

        const department = await Department.findByIdAndDelete(req.params.id);

        if (!department) {
            return res.status(404).json({
                message: "Department not found"
            });
        }

        res.json({
            message: "Department deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
