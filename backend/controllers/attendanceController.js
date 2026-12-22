
import Attendance from "../models/Attendance.js";

export const checkIn = async (req, res) => {
    try {
        const today = new Date().toISOString().split("T")[0];

        const existing = await Attendance.findOne({
            employee: req.user.id,
            date: today
        });

        if (existing) {
            return res.status(400).json({
                message: "Already checked in today"
            });
        }

        const attendance = await Attendance.create({
            employee: req.user.id,
            date: today,
            checkIn: new Date(),
            status: "Present"
        });

        res.status(201).json({
            message: "Check-in successful",
            attendance
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export const checkOut = async (req, res) => {
    try {
        const today = new Date().toISOString().split("T")[0];

        const attendance = await Attendance.findOne({
            employee: req.user.id,
            date: today
        });

        if (!attendance) {
            return res.status(404).json({
                message: "Please check in first"
            });
        }

        if (attendance.checkOut) {
            return res.status(400).json({
                message: "Already checked out today"
            });
        }

        attendance.checkOut = new Date();

        const difference =
            attendance.checkOut - attendance.checkIn;

        attendance.workingHours =
            Number((difference / (1000 * 60 * 60)).toFixed(2));

        await attendance.save();

        res.json({
            message: "Check-out successful",
            attendance
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export const getAttendance = async (req, res) => {
    try {
        let attendance;

        if (req.user.role === "Employee") {
            attendance = await Attendance.find({
                employee: req.user.id
            }).populate("employee", "name email");
        } else {
            attendance = await Attendance.find()
                .populate("employee", "name email")
                .sort({ date: -1 });
        }

        res.json(attendance);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
