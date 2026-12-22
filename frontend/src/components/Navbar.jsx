
import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-3">
            <Link className="navbar-brand fw-bold" to="/dashboard">
                HRMS
            </Link>

            <button
                className="navbar-toggler"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#navbarMenu"
            >
                <span className="navbar-toggler-icon"></span>
            </button>

            <div className="collapse navbar-collapse" id="navbarMenu">
                <ul className="navbar-nav me-auto">
                    <li className="nav-item">
                        <Link className="nav-link" to="/dashboard">
                            Dashboard
                        </Link>
                    </li>

                    <li className="nav-item">
                        <Link className="nav-link" to="/employees">
                            Employees
                        </Link>
                    </li>

                    <li className="nav-item">
                        <Link className="nav-link" to="/departments">
                            Departments
                        </Link>
                    </li>

                    <li className="nav-item">
                        <Link className="nav-link" to="/attendance">
                            Attendance
                        </Link>
                    </li>

                    <li className="nav-item">
                        <Link className="nav-link" to="/leaves">
                            Leaves
                        </Link>
                    </li>

                    <li className="nav-item">
                        <Link className="nav-link" to="/payroll">
                            Payroll
                        </Link>
                    </li>
                </ul>

                <div className="d-flex align-items-center text-white gap-3">
                    <span>
                        {user.name || "User"} ({user.role || "Employee"})
                    </span>

                    <button
                        className="btn btn-outline-light btn-sm"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
