import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Waste from "./pages/Waste";
import Reports from "./pages/Reports";
import QRToken from "./pages/QRToken";
import AccessQR from "./pages/AccessQR";
import Menu from "./pages/Menu";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import "./styles.css";

function App() {
  return (
    <BrowserRouter basename="/admin">
      <div className="app">
        <header className="nav">
          <div className="brand">Smart Mess Admin</div>
          <div className="nav-links">
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/waste">Waste</Link>
            <Link to="/reports">Reports</Link>
            <Link to="/menu">Menu</Link>
            <Link to="/access-qr">Access QR</Link>
            <Link to="/profile">Profile</Link>
          </div>
        </header>
        <main className="container">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/waste" element={<Waste />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/qr" element={<QRToken />} />
            <Route path="/access-qr" element={<AccessQR />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
