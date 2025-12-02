import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import Login from "./pages/Login";
import QRVerify from "./pages/QRVerify";
import AccessQR from "./pages/AccessQR";
import AttendanceQR from "./pages/AttendanceQR";
import Ratings from "./pages/Ratings";
import Menu from "./pages/Menu";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import "./styles.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="nav">
          <div className="brand">Smart Mess</div>
          <div className="nav-links">
            <Link to="/access-qr">Access QR</Link>
            <Link to="/attendance-qr">Attendance QR</Link>
            <Link to="/menu">Menu</Link>
            <Link to="/rate">Rate</Link>
            <Link to="/profile">Profile</Link>
          </div>
        </header>
        <main className="container">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/qr" element={<QRVerify />} />
            <Route path="/access-qr" element={<AccessQR />} />
            <Route path="/attendance-qr" element={<AttendanceQR />} />
            <Route path="/rate" element={<Ratings />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
