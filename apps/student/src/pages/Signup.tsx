import { useState } from "react";
import axios from "axios";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hostel, setHostel] = useState("");
  const [year, setYear] = useState<number>(1);
  const [department, setDepartment] = useState("");
  async function submit() {
    const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/register`, { name, email, password, hostel, year, department });
    localStorage.setItem("token", res.data.token);
    location.href = "/calendar";
  }
  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 480, margin: "40px auto" }}>
        <h2>Student Sign Up</h2>
        <div className="grid" style={{ marginTop: 12 }}>
          <input className="input" placeholder="name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="input" placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="input" placeholder="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <input className="input" placeholder="hostel" value={hostel} onChange={(e) => setHostel(e.target.value)} />
          <input className="input" type="number" min={1} max={5} placeholder="year" value={year} onChange={(e) => setYear(Number(e.target.value))} />
          <input className="input" placeholder="department" value={department} onChange={(e) => setDepartment(e.target.value)} />
          <button className="btn" onClick={submit}>Create Account</button>
        </div>
      </div>
    </div>
  );
}
