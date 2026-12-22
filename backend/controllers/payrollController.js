
import Payroll from "../models/Payroll.js";

export const addPayroll = async (req, res) => {
    try {
        const {
            employee,
            month,
            year,
            basicSalary,
            allowances = 0,
            deductions = 0
        } = req.body;

        if (
            !employee ||
            !month ||
            !year ||
            basicSalary === undefined
        ) {
            return res.status(400).json({
                message: "Employee, month, year and basic salary are required"
            });
        }

        const basic = Number(basicSalary);
        const extra = Number(allowances);
        const deduction = Number(deductions);

        if (
            !Number.isFinite(basic) ||
            !Number.isFinite(extra) ||
            !Number.isFinite(deduction) ||
            basic < 0 ||
            extra < 0 ||
            deduction < 0 ||
            deduction > basic + extra
        ) {
            return res.status(400).json({
                message: "Please enter valid salary amounts"
            });
        }

        const payroll = await Payroll.create({
            employee,
            month,
            year: Number(year),
            basicSalary: basic,
            allowances: extra,
            deductions: deduction,
            netSalary: basic + extra - deduction
        });

        res.status(201).json({
            message: "Payroll created successfully",
            payroll
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "Payroll already exists for this employee and month"
            });
        }

        res.status(500).json({ message: error.message });
    }
};

export const getPayroll = async (req, res) => {
    try {
        const query =
            req.user.role === "Employee"
                ? { employee: req.user.id }
                : {};

        const payroll = await Payroll.find(query)
            .populate("employee", "name email")
            .sort({ year: -1, createdAt: -1 });

        res.json(payroll);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updatePayrollStatus = async (req, res) => {
    try {
        const { paymentStatus } = req.body;

        if (!["Paid", "Pending"].includes(paymentStatus)) {
            return res.status(400).json({
                message: "Invalid payment status"
            });
        }

        const payroll = await Payroll.findById(req.params.id);

        if (!payroll) {
            return res.status(404).json({
                message: "Payroll not found"
            });
        }

        payroll.paymentStatus = paymentStatus;
        await payroll.save();

        res.json({
            message: "Payroll status updated successfully",
            payroll
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deletePayroll = async (req, res) => {
    try {
        const payroll = await Payroll.findById(req.params.id);

        if (!payroll) {
            return res.status(404).json({
                message: "Payroll not found"
            });
        }

        await payroll.deleteOne();

        res.json({
            message: "Payroll deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
