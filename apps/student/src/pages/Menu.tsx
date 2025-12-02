import { useEffect, useState } from "react";
import axios from "axios";

type Item = { id: number; date: string; mealType: "BREAKFAST" | "LUNCH" | "DINNER"; dishName: string };
type DayRow = { date: string; breakfast?: string; lunch?: string; dinner?: string };

export default function Menu() {
  const [days, setDays] = useState<DayRow[]>([]);
  const token = localStorage.getItem("token");
  useEffect(() => {
    const start = new Date();
    start.setDate(start.getDate() - start.getDay());
    axios
      .get(`${import.meta.env.VITE_API_URL}/api/menu/week`, { params: { start: start.toISOString() }, headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        const items: Item[] = res.data;
        const map = new Map<string, DayRow>();
        for (const it of items) {
          const key = new Date(it.date).toDateString();
          const row = map.get(key) || { date: key };
          if (it.mealType === "BREAKFAST") row.breakfast = it.dishName;
          if (it.mealType === "LUNCH") row.lunch = it.dishName;
          if (it.mealType === "DINNER") row.dinner = it.dishName;
          map.set(key, row);
        }
        const ordered = Array.from(map.values());
        ordered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setDays(ordered);
      });
  }, []);
  return (
    <div className="container">
      <div className="card">
        <h2>This Week's Menu</h2>
        <table className="table" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Breakfast</th>
              <th>Lunch</th>
              <th>Dinner</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date}>
                <td>{d.date}</td>
                <td>{d.breakfast || "—"}</td>
                <td>{d.lunch || "—"}</td>
                <td>{d.dinner || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
