import { useEffect, useState } from "react";
import axios from "axios";

type MenuItem = { id: number; date: string; mealType: string; dishName: string };

export default function Menu() {
  const token = localStorage.getItem("admin_token");
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [mealType, setMealType] = useState<string>("BREAKFAST");
  const [dishName, setDishName] = useState<string>("");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [weekStart, setWeekStart] = useState<string>(() => {
    const s = new Date();
    s.setDate(s.getDate() - s.getDay());
    return s.toISOString().slice(0, 10);
  });

  async function loadWeek(start?: string) {
    const params = start ? { start } : undefined;
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/menu/week`, {
      params,
      headers: { Authorization: `Bearer ${token}` },
    });
    setItems(res.data);
  }

  async function save() {
    const iso = new Date(date).toISOString();
    await axios.post(
      `${import.meta.env.VITE_API_URL}/api/menu`,
      { date: iso, mealType, dishName },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setDishName("");
    await loadWeek(new Date(weekStart).toISOString());
  }

  async function remove(id: number) {
    await axios.delete(`${import.meta.env.VITE_API_URL}/api/menu/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    await loadWeek(new Date(weekStart).toISOString());
  }

  useEffect(() => {
    loadWeek(new Date(weekStart).toISOString());
  }, [weekStart]);

  return (
    <div className="container">
      <div className="card">
        <h2>Menu Management</h2>
        <div className="grid" style={{ marginTop: 12 }}>
          <div className="row">
            <label>Week start</label>
            <input className="input" type="date" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} />
          </div>
          <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <select className="input" value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option>BREAKFAST</option>
            <option>LUNCH</option>
            <option>DINNER</option>
          </select>
          <input className="input" placeholder="Dish name" value={dishName} onChange={(e) => setDishName(e.target.value)} />
          <button className="btn" onClick={save}>Save Menu</button>
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h3>This Week</h3>
        <div className="grid" style={{ marginTop: 12 }}>
          {items.map((m) => (
            <div key={m.id} className="row" style={{ justifyContent: "space-between" }}>
              <div className="badge">{new Date(m.date).toDateString()} {m.mealType}</div>
              <div className="row" style={{ gap: 8 }}>
                <div>{m.dishName}</div>
                <button className="btn secondary" onClick={() => { setDate(new Date(m.date).toISOString().slice(0, 10)); setMealType(m.mealType); setDishName(m.dishName); }}>Edit</button>
                <button className="btn" onClick={() => remove(m.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
