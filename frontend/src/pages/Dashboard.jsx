
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {
    const [data, setData] = useState({
        totalUsers: 0,
        totalEmployees: 0,
        activeEmployees: 0,
        totalDepartments: 0,
        presentToday: 0,
        pendingLeaves: 0,
        totalPayroll: 0
    });

    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const response = await API.get("/dashboard");
                setData(response.data);
            } catch (err) {
                setError(err.response?.data?.message || "Dashboard loading failed");
            }
        };

        loadDashboard();
    }, []);

    const cards = [
        { title: "Total Users", value: data.totalUsers },
        { title: "Total Employees", value: data.totalEmployees },
        { title: "Active Employees", value: data.activeEmployees },
        { title: "Departments", value: data.totalDepartments },
        { title: "Present Today", value: data.presentToday },
        { title: "Pending Leaves", value: data.pendingLeaves },
        {
            title: "Total Payroll",
            value: `₹${Number(data.totalPayroll).toLocaleString("en-IN")}`
        }
    ];

    return (
        <div className="container-fluid p-4">
            <h2 className="mb-2">Dashboard</h2>
            <p className="text-muted">HRMS overview and statistics</p>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="row g-4 mt-2">
                {cards.map((card) => (
                    <div className="col-md-4 col-lg-3" key={card.title}>
                        <div className="card dashboard-card shadow-sm p-3">
                            <h6 className="text-muted">{card.title}</h6>
                            <h3 className="fw-bold mb-0">{card.value}</h3>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Dashboard;
