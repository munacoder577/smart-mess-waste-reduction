import { useState } from "react";
import axios from "axios";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  async function submit() {
    const token = localStorage.getItem("admin_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
    const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/admin/register`, { name, email, password }, { headers });
    localStorage.setItem("admin_token", res.data.token);
    location.href = "/admin/dashboard";
  }
  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 480, margin: "40px auto" }}>
        <h2>Admin Sign Up</h2>
        <div className="grid" style={{ marginTop: 12 }}>
          <input className="input" placeholder="name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="input" placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="input" placeholder="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="btn" onClick={submit}>Create Admin Account</button>
        </div>
      </div>
    </div>
  );
}
