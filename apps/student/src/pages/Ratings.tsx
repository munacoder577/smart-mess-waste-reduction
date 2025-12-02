import { useEffect, useState } from "react";
import axios from "axios";

export default function Ratings() {
  const [date, setDate] = useState<string>(new Date().toISOString());
  const [mealType, setMealType] = useState<string>("LUNCH");
  const [menu, setMenu] = useState<any | null>(null);
  const [existing, setExisting] = useState<any | null>(null);
  const [rating, setRating] = useState<number>(5);
  const token = localStorage.getItem("token");
  async function load() {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/ratings/me/day`, { params: { date, meal_type: mealType }, headers: { Authorization: `Bearer ${token}` } });
    setMenu(res.data.menu);
    setExisting(res.data.rating);
    if (res.data.rating) setRating(res.data.rating.rating);
  }
  useEffect(() => {
    load();
  }, [date, mealType]);
  async function submit() {
    if (!menu) return;
    const r = await axios.post(`${import.meta.env.VITE_API_URL}/api/ratings`, { menuId: menu.id, rating, wantAgain: rating >= 4 }, { headers: { Authorization: `Bearer ${token}` } });
    setExisting(r.data);
  }
  async function remove() {
    if (!existing) return;
    await axios.delete(`${import.meta.env.VITE_API_URL}/api/ratings/${existing.id}`, { headers: { Authorization: `Bearer ${token}` } });
    setExisting(null);
  }
  return (
    <div className="container">
      <div className="card">
        <h2>Rate Today’s Meal</h2>
        <div className="row" style={{ marginTop: 12 }}>
          <input className="input" type="date" value={date.slice(0,10)} onChange={(e) => setDate(new Date(e.target.value).toISOString())} />
          <select className="input" value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option>BREAKFAST</option>
            <option>LUNCH</option>
            <option>DINNER</option>
          </select>
        </div>
        {menu ? (
          <div className="grid" style={{ marginTop: 12 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div className="badge">{new Date(menu.date).toDateString()} {menu.mealType} {menu.dishName}</div>
              <div className="row" style={{ gap: 8 }}>
                <input className="input" type="number" min={1} max={5} value={rating} onChange={(e) => setRating(Number(e.target.value))} />
                <button className="btn" onClick={submit}>{existing ? "Update" : "Rate"}</button>
                {existing && <button className="btn secondary" onClick={remove}>Delete</button>}
              </div>
            </div>
          </div>
        ) : (
          <div className="badge" style={{ marginTop: 12 }}>No menu set for this selection</div>
        )}
      </div>
    </div>
  );
}
