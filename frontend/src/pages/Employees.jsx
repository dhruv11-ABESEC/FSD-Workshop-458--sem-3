
import React, { useEffect, useState } from "react";
import API from "../services/api";

const emptyForm = {
    employeeId: "",
    name: "",
    email: "",
    phone: "",
    designation: "",
    department: "",
    joiningDate: "",
    salary: "",
    status: "Active"
};

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const isAdmin = user.role === "Admin";

    const loadData = async () => {
        try {
            const [employeeRes, departmentRes] = await Promise.all([
                API.get("/employees"),
                API.get("/departments")
            ]);

            setEmployees(employeeRes.data);
            setDepartments(departmentRes.data);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load employees");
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
                salary: Number(form.salary || 0),
                department: form.department || null
            };

            if (editingId) {
                await API.put(`/employees/${editingId}`, payload);
                setMessage("Employee updated successfully");
            } else {
                await API.post("/employees", payload);
                setMessage("Employee added successfully");
            }

            setForm(emptyForm);
            setEditingId(null);
            await loadData();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to save employee");
        }
    };

    const editEmployee = (employee) => {
        setEditingId(employee._id);

        setForm({
            employeeId: employee.employeeId || "",
            name: employee.name || "",
            email: employee.email || "",
            phone: employee.phone || "",
            designation: employee.designation || "",
            department: employee.department?._id || "",
            joiningDate: employee.joiningDate
                ? employee.joiningDate.substring(0, 10)
                : "",
            salary: employee.salary ?? "",
            status: employee.status || "Active"
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const deleteEmployee = async (id) => {
        if (!window.confirm("Delete this employee?")) return;

        try {
            await API.delete(`/employees/${id}`);
            setMessage("Employee deleted successfully");
            await loadData();
        } catch (err) {
            setError(err.response?.data?.message || "Delete failed");
        }
    };

    const filteredEmployees = employees.filter((employee) =>
        `${employee.name} ${employee.email} ${employee.employeeId}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="container-fluid p-4">
            <h2 className="mb-4">Employee Management</h2>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            {isAdmin && (
                <div className="card shadow-sm p-4 mb-4">
                    <h4>{editingId ? "Update Employee" : "Add Employee"}</h4>

                    <form onSubmit={handleSubmit}>
                        <div className="row">
                            {[
                                ["employeeId", "Employee ID"],
                                ["name", "Full Name"],
                                ["email", "Email"],
                                ["phone", "Phone"],
                                ["designation", "Designation"],
                                ["salary", "Salary"]
                            ].map(([name, label]) => (
                                <div className="col-md-4 mb-3" key={name}>
                                    <label className="form-label">{label}</label>
                                    <input
                                        className="form-control"
                                        name={name}
                                        type={name === "salary" ? "number" : "text"}
                                        value={form[name]}
                                        onChange={handleChange}
                                        required={name !== "salary"}
                                        min={name === "salary" ? "0" : undefined}
                                    />
                                </div>
                            ))}

                            <div className="col-md-4 mb-3">
                                <label className="form-label">Department</label>
                                <select
                                    className="form-select"
                                    name="department"
                                    value={form.department}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Department</option>
                                    {departments.map((department) => (
                                        <option
                                            key={department._id}
                                            value={department._id}
                                        >
                                            {department.departmentName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">Joining Date</label>
                                <input
                                    type="date"
                                    name="joiningDate"
                                    className="form-control"
                                    value={form.joiningDate}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">Status</label>
                                <select
                                    className="form-select"
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option>Active</option>
                                    <option>Inactive</option>
                                </select>
                            </div>
                        </div>

                        <button className="btn btn-primary me-2">
                            {editingId ? "Update Employee" : "Add Employee"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => {
                                    setEditingId(null);
                                    setForm(emptyForm);
                                }}
                            >
                                Cancel
                            </button>
                        )}
                    </form>
                </div>
            )}

            <div className="card shadow-sm p-3">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h4>Employee List</h4>
                    <input
                        className="form-control search-input"
                        placeholder="Search employees..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th>Employee ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Designation</th>
                                <th>Department</th>
                                <th>Salary</th>
                                <th>Status</th>
                                {isAdmin && <th>Actions</th>}
                            </tr>
                        </thead>

                        <tbody>
                            {filteredEmployees.length === 0 ? (
                                <tr>
                                    <td colSpan={isAdmin ? 9 : 8} className="text-center">
                                        No employees found
                                    </td>
                                </tr>
                            ) : (
                                filteredEmployees.map((employee) => (
                                    <tr key={employee._id}>
                                        <td>{employee.employeeId}</td>
                                        <td>{employee.name}</td>
                                        <td>{employee.email}</td>
                                        <td>{employee.phone}</td>
                                        <td>{employee.designation}</td>
                                        <td>
                                            {employee.department?.departmentName || "-"}
                                        </td>
                                        <td>₹{employee.salary}</td>
                                        <td>{employee.status}</td>

                                        {isAdmin && (
                                            <td>
                                                <button
                                                    className="btn btn-sm btn-warning me-2"
                                                    onClick={() => editEmployee(employee)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => deleteEmployee(employee._id)}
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

export default Employees;
