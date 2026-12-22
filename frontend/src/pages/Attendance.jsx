
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Attendance() {
    const [records, setRecords] = useState([]);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const isEmployee = user.role === "Employee";

    const loadAttendance = async () => {
        try {
            const response = await API.get("/attendance");
            setRecords(response.data);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load attendance");
        }
    };

    useEffect(() => {
        loadAttendance();
    }, []);

    const handleCheckIn = async () => {
        setMessage("");
        setError("");

        try {
            const response = await API.post("/attendance/checkin");
            setMessage(response.data.message);
            loadAttendance();
        } catch (err) {
            setError(err.response?.data?.message || "Check-in failed");
        }
    };

    const handleCheckOut = async () => {
        setMessage("");
        setError("");

        try {
            const response = await API.post("/attendance/checkout");
            setMessage(response.data.message);
            loadAttendance();
        } catch (err) {
            setError(err.response?.data?.message || "Check-out failed");
        }
    };

    return (
        <div className="container-fluid p-4">
            <h2 className="mb-4">Attendance Management</h2>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            {isEmployee && (
                <div className="card shadow-sm p-4 mb-4">
                    <h4>Mark Your Attendance</h4>
                    <p className="text-muted">
                        Record your daily check-in and check-out.
                    </p>

                    <button
                        className="btn btn-success me-2"
                        onClick={handleCheckIn}
                    >
                        Check In
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={handleCheckOut}
                    >
                        Check Out
                    </button>
                </div>
            )}

            <div className="card shadow-sm p-3">
                <h4 className="mb-3">Attendance History</h4>

                <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th>Employee</th>
                                <th>Date</th>
                                <th>Check In</th>
                                <th>Check Out</th>
                                <th>Working Hours</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {records.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center">
                                        No attendance records found
                                    </td>
                                </tr>
                            ) : (
                                records.map((record) => (
                                    <tr key={record._id}>
                                        <td>{record.user?.name || "Unknown"}</td>
                                        <td>{record.date}</td>
                                        <td>
                                            {record.checkIn
                                                ? new Date(record.checkIn).toLocaleTimeString()
                                                : "-"}
                                        </td>
                                        <td>
                                            {record.checkOut
                                                ? new Date(record.checkOut).toLocaleTimeString()
                                                : "-"}
                                        </td>
                                        <td>{record.workingHours} hrs</td>
                                        <td>{record.status}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Attendance;
