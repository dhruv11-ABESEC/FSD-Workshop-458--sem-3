
import Leave from "../models/Leave.js";

export const applyLeave = async (req, res) => {
    try {
        const { leaveType, startDate, endDate, reason } = req.body;

        if (!leaveType || !startDate || !endDate || !reason) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end < start
        ) {
            return res.status(400).json({
                message: "Invalid leave dates"
            });
        }

        const leave = await Leave.create({
            employee: req.user.id,
            leaveType,
            startDate: start,
            endDate: end,
            reason
        });

        res.status(201).json({
            message: "Leave applied successfully",
            leave
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getLeaves = async (req, res) => {
    try {
        let query = {};

        if (req.user.role === "Employee") {
            query.employee = req.user.id;
        }

        const leaves = await Leave.find(query)
            .populate("employee", "name email")
            .sort({ createdAt: -1 });

        res.json(leaves);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateLeaveStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid leave status"
            });
        }

        const leave = await Leave.findById(req.params.id);

        if (!leave) {
            return res.status(404).json({
                message: "Leave not found"
            });
        }

        if (leave.status !== "Pending") {
            return res.status(400).json({
                message: "This leave has already been processed"
            });
        }

        leave.status = status;
        await leave.save();

        res.json({
            message: `Leave ${status.toLowerCase()} successfully`,
            leave
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteLeave = async (req, res) => {
    try {
        const leave = await Leave.findById(req.params.id);

        if (!leave) {
            return res.status(404).json({
                message: "Leave not found"
            });
        }

        if (
            req.user.role === "Employee" &&
            leave.employee.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: "You cannot delete another employee's leave"
            });
        }

        if (
            req.user.role === "Employee" &&
            leave.status !== "Pending"
        ) {
            return res.status(400).json({
                message: "Only pending leave applications can be deleted"
            });
        }

        await leave.deleteOne();

        res.json({ message: "Leave deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
