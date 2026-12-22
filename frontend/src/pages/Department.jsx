
import React, { useEffect, useState } from "react";
import API from "../services/api";

const emptyForm = {
    departmentName: "",
    departmentCode: "",
    description: "",
    manager: "",
    status: "Active"
};

function Department() {
    const [departments, setDepartments] = useState([]);
    const [managers, setManagers] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const isAdmin = user.role === "Admin";

    const loadData = async () => {
        try {
            const departmentRes = await API.get("/departments");
            setDepartments(departmentRes.data);

            if (isAdmin) {
                const usersRes = await API.get("/employees");
                setManagers(usersRes.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load departments");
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
        setError("");
        setMessage("");

        try {
            const payload = {
                ...form,
                manager: form.manager || null
            };

            if (editingId) {
                await API.put(`/departments/${editingId}`, payload);
                setMessage("Department updated successfully");
            } else {
                await API.post("/departments", payload);
                setMessage("Department added successfully");
            }

            setForm(emptyForm);
            setEditingId(null);
            await loadData();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to save department");
        }
    };

    const editDepartment = (department) => {
        setEditingId(department._id);

        setForm({
            departmentName: department.departmentName || "",
            departmentCode: department.departmentCode || "",
            description: department.description || "",
            manager: department.manager?._id || "",
            status: department.status || "Active"
        });
    };

    const deleteDepartment = async (id) => {
        if (!window.confirm("Delete this department?")) return;

        try {
            await API.delete(`/departments/${id}`);
            setMessage("Department deleted successfully");
            await loadData();
        } catch (err) {
            setError(err.response?.data?.message || "Delete failed");
        }
    };

    return (
        <div className="container-fluid p-4">
            <h2 className="mb-4">Department Management</h2>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            {isAdmin && (
                <div className="card shadow-sm p-4 mb-4">
                    <h4>{editingId ? "Update Department" : "Add Department"}</h4>

                    <form onSubmit={handleSubmit}>
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Department Name</label>
                                <input
                                    className="form-control"
                                    name="departmentName"
                                    value={form.departmentName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Department Code</label>
                                <input
                                    className="form-control"
                                    name="departmentCode"
                                    value={form.departmentCode}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Manager</label>
                                <select
                                    className="form-select"
                                    name="manager"
                                    value={form.manager}
                                    onChange={handleChange}
                                >
                                    <option value="">No Manager</option>
                                    {managers.map((manager) => (
                                        <option key={manager._id} value={manager._id}>
                                            {manager.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6 mb-3">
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

                            <div className="col-12 mb-3">
                                <label className="form-label">Description</label>
                                <textarea
                                    className="form-control"
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <button className="btn btn-primary me-2">
                            {editingId ? "Update Department" : "Add Department"}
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
                <h4 className="mb-3">Department List</h4>

                <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th>Code</th>
                                <th>Department</th>
                                <th>Description</th>
                                <th>Manager</th>
                                <th>Status</th>
                                {isAdmin && <th>Actions</th>}
                            </tr>
                        </thead>

                        <tbody>
                            {departments.length === 0 ? (
                                <tr>
                                    <td colSpan={isAdmin ? 6 : 5} className="text-center">
                                        No departments found
                                    </td>
                                </tr>
                            ) : (
                                departments.map((department) => (
                                    <tr key={department._id}>
                                        <td>{department.departmentCode}</td>
                                        <td>{department.departmentName}</td>
                                        <td>{department.description}</td>
                                        <td>{department.manager?.name || "-"}</td>
                                        <td>{department.status}</td>

                                        {isAdmin && (
                                            <td>
                                                <button
                                                    className="btn btn-sm btn-warning me-2"
                                                    onClick={() => editDepartment(department)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => deleteDepartment(department._id)}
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

export default Department;
