
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Department from "./pages/Department";
import Attendance from "./pages/Attendance";
import Leaves from "./pages/Leaves";
import Payroll from "./pages/Payroll";

function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute />}>
                <Route
                    path="/dashboard"
                    element={
                        <>
                            <Navbar />
                            <Dashboard />
                        </>
                    }
                />

                <Route
                    path="/employees"
                    element={
                        <>
                            <Navbar />
                            <Employees />
                        </>
                    }
                />

                <Route
                    path="/departments"
                    element={
                        <>
                            <Navbar />
                            <Department />
                        </>
                    }
                />

                <Route
                    path="/attendance"
                    element={
                        <>
                            <Navbar />
                            <Attendance />
                        </>
                    }
                />

                <Route
                    path="/leaves"
                    element={
                        <>
                            <Navbar />
                            <Leaves />
                        </>
                    }
                />

                <Route
                    path="/payroll"
                    element={
                        <>
                            <Navbar />
                            <Payroll />
                        </>
                    }
                />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    );
}

export default App;
