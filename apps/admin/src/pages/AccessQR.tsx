import { useEffect, useState } from "react";
import axios from "axios";
import { QRCodeCanvas } from "qrcode.react";

export default function AccessQR() {
  const [date, setDate] = useState<string>(new Date().toISOString());
  const [mealType, setMealType] = useState<string>("LUNCH");
  const [tokenValue, setTokenValue] = useState<string>("");
  const adminToken = localStorage.getItem("admin_token");
  async function generate() {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/attendance/qr/token`, { params: { date, meal_type: mealType }, headers: { Authorization: `Bearer ${adminToken}` } });
    setTokenValue(res.data.token);
  }
  useEffect(() => {
    generate();
  }, []);
  return (
    <div className="container">
      <div className="card">
        <div className="hero-title">Access QR</div>
        <div className="row" style={{ marginTop: 12 }}>
          <input className="input" type="datetime-local" value={date.slice(0, 16)} onChange={(e) => setDate(e.target.value)} />
          <select className="input" value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option>BREAKFAST</option>
            <option>LUNCH</option>
            <option>DINNER</option>
          </select>
          <button className="btn" onClick={generate}>Generate</button>
        </div>
        <div style={{ marginTop: 16 }}>
          {tokenValue && (
            <div className="qr-wrap" style={{ zIndex: 1 }}>
              <div className="accent-orb" style={{ zIndex: 0 }}></div>
              <QRCodeCanvas value={tokenValue} size={320} bgColor="#ffffff" fgColor="#000000" includeMargin={true} level="H" />
            </div>
          )}
          <div className="row" style={{ gap: 8, marginTop: 12 }}>
            <div className="badge">{mealType}</div>
            <div className="badge">{new Date(date).toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
