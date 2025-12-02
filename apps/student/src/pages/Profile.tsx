import { useEffect, useState } from "react";
import axios from "axios";

export default function Profile() {
  const [data, setData] = useState<any | null>(null);
  const token = localStorage.getItem("token");
  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setData(res.data));
  }, []);
  if (!data) return <div className="container"><div className="card">Loading...</div></div>;
  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 640, margin: "20px auto" }}>
        <h2>My Profile</h2>
        <div className="grid" style={{ marginTop: 12 }}>
          <div className="row"><div className="badge">Name</div><div>{data.name}</div></div>
          <div className="row"><div className="badge">Email</div><div>{data.email}</div></div>
          <div className="row"><div className="badge">Hostel</div><div>{data.hostel}</div></div>
          <div className="row"><div className="badge">Year</div><div>{data.year}</div></div>
          <div className="row"><div className="badge">Department</div><div>{data.department}</div></div>
          <div className="row"><div className="badge">Joined</div><div>{new Date(data.createdAt).toLocaleString()}</div></div>
        </div>
      </div>
    </div>
  );
}
