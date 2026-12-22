
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import Department from "../models/Department.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";

export const getDashboard = async (req, res) => {
    try {
        const today = new Date().toISOString().split("T")[0];

        const [
            totalUsers,
            totalEmployees,
            activeEmployees,
            totalDepartments,
            presentToday,
            pendingLeaves,
            payrollRecords
        ] = await Promise.all([
            User.countDocuments(),
            Employee.countDocuments(),
            Employee.countDocuments({ status: "Active" }),
            Department.countDocuments(),
            Attendance.countDocuments({
                date: today,
                status: "Present"
            }),
            Leave.countDocuments({ status: "Pending" }),
            Payroll.find()
        ]);

        const totalPayroll = payrollRecords.reduce(
            (total, item) => total + item.netSalary,
            0
        );

        res.json({
            totalUsers,
            totalEmployees,
            activeEmployees,
            totalDepartments,
            presentToday,
            pendingLeaves,
            totalPayroll
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
