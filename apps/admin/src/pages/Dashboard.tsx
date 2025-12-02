import { useEffect, useState } from "react";
import axios from "axios";
import { Line, Bar } from "react-chartjs-2";
import { QRCodeCanvas } from "qrcode.react";
import { Chart as ChartJS, LineElement, BarElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";

ChartJS.register(LineElement, BarElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function Dashboard() {
  const [count, setCount] = useState<number>(0);
  const [pred, setPred] = useState<{ predictedAttendance: number; predictedWaste: number } | null>(null);
  const [prefs, setPrefs] = useState<any[]>([]);
  const [date, setDate] = useState<string>(new Date().toISOString());
  const [mealType, setMealType] = useState<string>("LUNCH");
  const [qrToken, setQrToken] = useState<string>("");
  const [attendees, setAttendees] = useState<Array<{ id: number; name: string; email: string }>>([]);
  const token = localStorage.getItem("admin_token");
  useEffect(() => {
    const fetch = async () => {
      const c = await axios.get(`${import.meta.env.VITE_API_URL}/api/attendance/count`, { params: { date, meal_type: mealType }, headers: { Authorization: `Bearer ${token}` } });
      setCount(c.data.count);
      const l = await axios.get(`${import.meta.env.VITE_API_URL}/api/attendance/list`, { params: { date, meal_type: mealType }, headers: { Authorization: `Bearer ${token}` } });
      setAttendees(l.data);
      const p = await axios.get(`${import.meta.env.VITE_API_URL}/api/predict`, { params: { date, meal_type: mealType }, headers: { Authorization: `Bearer ${token}` } });
      setPred(p.data);
      const pr = await axios.get(`${import.meta.env.VITE_API_URL}/api/ratings/preferences`, { headers: { Authorization: `Bearer ${token}` } });
      setPrefs(pr.data);
    };
    fetch();
    const id = setInterval(fetch, 5000);
    return () => clearInterval(id);
  }, [date, mealType]);

  async function generateQR() {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/attendance/qr/token`, { params: { date, meal_type: mealType }, headers: { Authorization: `Bearer ${token}` } });
    setQrToken(res.data.token);
  }
  const chartData = {
    labels: ["Attendance", "Waste"],
    datasets: [{ label: "Prediction", data: pred ? [pred.predictedAttendance, pred.predictedWaste] : [0, 0], borderColor: "blue" }]
  };
  const prefData = {
    labels: prefs.map((p) => p.dishName),
    datasets: [{ label: "Avg Rating", data: prefs.map((p) => p.avgRating), backgroundColor: "orange" }]
  };
  return (
    <div className="container">
      <div className="grid">
        <div className="card">
          <h2>Real-Time Attendance</h2>
          <div className="row" style={{ marginTop: 8 }}>
            <input className="input" type="datetime-local" value={date.slice(0, 16)} onChange={(e) => setDate(e.target.value)} />
            <select className="input" value={mealType} onChange={(e) => setMealType(e.target.value)}>
              <option>BREAKFAST</option>
              <option>LUNCH</option>
              <option>DINNER</option>
            </select>
          </div>
          <div className="badge" style={{ marginTop: 8 }}>Count: {count}</div>
          <div className="grid" style={{ marginTop: 12 }}>
            {attendees.map((a) => (
              <div key={a.id} className="row" style={{ justifyContent: "space-between" }}>
                <div className="badge">{a.name}</div>
                <div className="badge">{a.email}</div>
              </div>
            ))}
            {attendees.length === 0 && <div className="badge" style={{ opacity: 0.7 }}>No attendees yet</div>}
          </div>
        </div>
        <div className="card">
          <div className="hero-title">QR Generator</div>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn" onClick={generateQR}>Generate QR</button>
          </div>
          <div style={{ marginTop: 16 }}>
            {qrToken && (
              <div className="qr-wrap" style={{ zIndex: 1 }}>
                <div className="accent-orb" style={{ zIndex: 0 }}></div>
                <QRCodeCanvas value={qrToken} size={320} bgColor="#ffffff" fgColor="#000000" includeMargin={true} level="H" />
              </div>
            )}
            <div className="row" style={{ gap: 8, marginTop: 12 }}>
              <div className="badge">{mealType}</div>
              <div className="badge">{new Date(date).toLocaleString()}</div>
            </div>
          </div>
        </div>
        <div className="card">
          <h3>AI-Based Meal Prediction</h3>
          <Line data={chartData} />
        </div>
        <div className="card">
          <h3>Dish Preference Analytics</h3>
          <Bar data={prefData} />
        </div>
      </div>
    </div>
  );
}
