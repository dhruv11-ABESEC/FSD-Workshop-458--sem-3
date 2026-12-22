
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Payroll() {
    const [payroll, setPayroll] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [form, setForm] = useState({
        employee: "",
        month: "",
        basicSalary: "",
        allowances: "0",
        deductions: "0"
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const isAdmin = user.role === "Admin";

    const loadData = async () => {
        try {
            const response = await API.get("/payroll");
            setPayroll(response.data);

            if (isAdmin) {
                const employeeResponse = await API.get("/employees");
                setEmployees(employeeResponse.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load payroll");
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            const payload = {
                ...form,
                basicSalary: Number(form.basicSalary),
                allowances: Number(form.allowances),
                deductions: Number(form.deductions)
            };

            const response = await API.post("/payroll", payload);

            setMessage(response.data.message);

            setForm({
                employee: "",
                month: "",
                basicSalary: "",
                allowances: "0",
                deductions: "0"
            });

            loadData();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to create payroll");
        }
    };

    const updateStatus = async (id, paymentStatus) => {
        try {
            await API.put(`/payroll/${id}/status`, { paymentStatus });
            setMessage("Payment status updated");
            loadData();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update status");
        }
    };

    const deletePayroll = async (id) => {
        if (!window.confirm("Delete this payroll record?")) return;

        try {
            await API.delete(`/payroll/${id}`);
            setMessage("Payroll deleted successfully");
            loadData();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete payroll");
        }
    };

    return (
        <div className="container-fluid p-4">
            <h2 className="mb-4">Payroll Management</h2>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            {isAdmin && (
                <div className="card shadow-sm p-4 mb-4">
                    <h4 className="mb-3">Generate Salary</h4>

                    <form onSubmit={handleSubmit}>
                        <div className="row">
                            <div className="col-md-4 mb-3">
                                <label className="form-label">Employee</label>
                                <select
                                    className="form-select"
                                    name="employee"
                                    value={form.employee}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Employee</option>
                                    {employees.map((employee) => (
                                        <option key={employee._id} value={employee._id}>
                                            {employee.name} - {employee.employeeId}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">Month</label>
                                <input
                                    type="month"
                                    className="form-control"
                                    name="month"
                                    value={form.month}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">Basic Salary</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="basicSalary"
                                    min="0"
                                    value={form.basicSalary}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">Allowances</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="allowances"
                                    min="0"
                                    value={form.allowances}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">Deductions</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="deductions"
                                    min="0"
                                    value={form.deductions}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <button className="btn btn-primary">
                            Generate Payroll
                        </button>
                    </form>
                </div>
            )}

            <div className="card shadow-sm p-3">
                <h4 className="mb-3">Payroll Records</h4>

                <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th>Employee</th>
                                <th>Month</th>
                                <th>Basic Salary</th>
                                <th>Allowances</th>
                                <th>Deductions</th>
                                <th>Net Salary</th>
                                <th>Status</th>
                                {isAdmin && <th>Actions</th>}
                            </tr>
                        </thead>

                        <tbody>
                            {payroll.length === 0 ? (
                                <tr>
                                    <td colSpan={isAdmin ? 8 : 7} className="text-center">
                                        No payroll records found
                                    </td>
                                </tr>
                            ) : (
                                payroll.map((item) => (
                                    <tr key={item._id}>
                                        <td>{item.employee?.name || "Unknown"}</td>
                                        <td>{item.month}</td>
                                        <td>₹{item.basicSalary}</td>
                                        <td>₹{item.allowances}</td>
                                        <td>₹{item.deductions}</td>
                                        <td>₹{item.netSalary}</td>
                                        <td>{item.paymentStatus}</td>

                                        {isAdmin && (
                                            <td>
                                                {item.paymentStatus !== "Paid" && (
                                                    <button
                                                        className="btn btn-sm btn-success me-2"
                                                        onClick={() =>
                                                            updateStatus(item._id, "Paid")
                                                        }
                                                    >
                                                        Mark Paid
                                                    </button>
                                                )}

                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => deletePayroll(item._id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        )}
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

export default Payroll;
