
import Employee from "../models/Employee.js";

export const addEmployee = async (req, res) => {
    try {
        const employee = await Employee.create(req.body);

        res.status(201).json({
            message: "Employee added successfully",
            employee
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const getEmployees = async (req, res) => {
    try {
        const { search, status, department } = req.query;

        const filter = {};

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { employeeId: { $regex: search, $options: "i" } }
            ];
        }

        if (status) filter.status = status;
        if (department) filter.department = department;

        const employees = await Employee.find(filter)
            .populate("department", "departmentName departmentCode")
            .sort({ createdAt: -1 });

        res.json(employees);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export const getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id)
            .populate("department", "departmentName");

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.json(employee);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export const updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.json({
            message: "Employee updated successfully",
            employee
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.json({
            message: "Employee deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
