
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Leaves() {
    const [leaves, setLeaves] = useState([]);

    const [form, setForm] = useState({
        leaveType: "Casual",
        startDate: "",
        endDate: "",
        reason: ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const isAdmin = user.role === "Admin";
    const isManager = user.role === "Manager";

    const loadLeaves = async () => {
        try {
            const response = await API.get("/leaves");
            setLeaves(response.data);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load leaves");
        }
    };

    useEffect(() => {
        loadLeaves();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const applyLeave = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            const response = await API.post("/leaves", form);
            setMessage(response.data.message);

            setForm({
                leaveType: "Casual",
                startDate: "",
                endDate: "",
                reason: ""
            });

            loadLeaves();
        } catch (err) {
            setError(err.response?.data?.message || "Leave application failed");
        }
    };

    const updateStatus = async (id, status) => {
        try {
            const response = await API.put(`/leaves/${id}/status`, { status });
            setMessage(response.data.message);
            loadLeaves();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update leave");
        }
    };

    const deleteLeave = async (id) => {
        if (!window.confirm("Delete this leave application?")) return;

        try {
            const response = await API.delete(`/leaves/${id}`);
            setMessage(response.data.message);
            loadLeaves();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete leave");
        }
    };

    return (
        <div className="container-fluid p-4">
            <h2 className="mb-4">Leave Management</h2>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card shadow-sm p-4 mb-4">
                <h4 className="mb-3">Apply for Leave</h4>

                <form onSubmit={applyLeave}>
                    <div className="row">
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Leave Type</label>
                            <select
                                className="form-select"
                                name="leaveType"
                                value={form.leaveType}
                                onChange={handleChange}
                            >
                                <option>Casual</option>
                                <option>Sick</option>
                                <option>Earned</option>
                            </select>
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Start Date</label>
                            <input
                                type="date"
                                className="form-control"
                                name="startDate"
                                value={form.startDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">End Date</label>
                            <input
                                type="date"
                                className="form-control"
                                name="endDate"
                                value={form.endDate}
                                onChange={handleChange}
                                min={form.startDate || undefined}
                                required
                            />
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Reason</label>
                            <input
                                className="form-control"
                                name="reason"
                                value={form.reason}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <button className="btn btn-primary">
                        Submit Leave Application
                    </button>
                </form>
            </div>

            <div className="card shadow-sm p-3">
                <h4 className="mb-3">Leave Applications</h4>

                <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th>Employee</th>
                                <th>Type</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Reason</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {leaves.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center">
                                        No leave applications found
                                    </td>
                                </tr>
                            ) : (
                                leaves.map((leave) => (
                                    <tr key={leave._id}>
                                        <td>{leave.user?.name || "Unknown"}</td>
                                        <td>{leave.leaveType}</td>
                                        <td>
                                            {new Date(leave.startDate).toLocaleDateString()}
                                        </td>
                                        <td>
                                            {new Date(leave.endDate).toLocaleDateString()}
                                        </td>
                                        <td>{leave.reason}</td>
                                        <td>{leave.status}</td>
                                        <td>
                                            {(isAdmin || isManager) &&
                                                leave.status === "Pending" && (
                                                    <>
                                                        <button
                                                            className="btn btn-sm btn-success me-2"
                                                            onClick={() =>
                                                                updateStatus(leave._id, "Approved")
                                                            }
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            className="btn btn-sm btn-danger"
                                                            onClick={() =>
                                                                updateStatus(leave._id, "Rejected")
                                                            }
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}

                                            {leave.status === "Pending" && (
                                                <button
                                                    className="btn btn-sm btn-outline-danger ms-2"
                                                    onClick={() => deleteLeave(leave._id)}
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </td>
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

export default Leaves;
