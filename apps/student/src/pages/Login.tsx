import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  async function submit() {
    const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/login`, { email, password });
    localStorage.setItem("token", res.data.token);
    location.href = "/qr";
  }
  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 420, margin: "40px auto" }}>
        <h2>Student Login</h2>
        <div className="grid" style={{ marginTop: 12 }}>
          <input className="input" placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="input" placeholder="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="btn" onClick={submit}>Login</button>
          <Link to="/signup" style={{ textAlign: "center", color: "#93c5fd" }}>Create a student account</Link>
        </div>
      </div>
    </div>
  );
}
