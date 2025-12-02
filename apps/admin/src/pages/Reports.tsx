import { useState } from "react";

export default function Reports() {
  const [type, setType] = useState("attendance");
  function download() {
    const token = localStorage.getItem("admin_token");
    const url = `${import.meta.env.VITE_API_URL}/api/reports/export?type=${type}`;
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.blob())
      .then((b) => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(b);
        a.download = `${type}.csv`;
        a.click();
      });
  }
  return (
    <div className="container">
      <div className="card">
        <h2>Reports & Exports</h2>
        <div className="row" style={{ marginTop: 12 }}>
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="attendance">Attendance</option>
            <option value="waste">Waste</option>
          </select>
          <button className="btn" onClick={download}>Download CSV</button>
        </div>
      </div>
    </div>
  );
}
