import { useState } from "react";
import axios from "axios";

export default function Waste() {
  const token = localStorage.getItem("admin_token");
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [mealType, setMealType] = useState<string>("LUNCH");
  const [amount, setAmount] = useState<number>(0);
  const [dish, setDish] = useState<string>("");
  async function submit() {
    await axios.post(
      `${import.meta.env.VITE_API_URL}/api/waste`,
      { date, mealType, wasteAmountKg: amount, dishName: dish },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert("submitted");
  }
  return (
    <div className="container">
      <div className="card">
        <h2>Waste Tracking</h2>
        <div className="grid" style={{ marginTop: 12 }}>
          <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <select className="input" value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option>BREAKFAST</option>
            <option>LUNCH</option>
            <option>DINNER</option>
          </select>
          <input className="input" type="number" placeholder="kg" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
          <input className="input" placeholder="dish" value={dish} onChange={(e) => setDish(e.target.value)} />
          <button className="btn" onClick={submit}>Save</button>
        </div>
      </div>
    </div>
  );
}
