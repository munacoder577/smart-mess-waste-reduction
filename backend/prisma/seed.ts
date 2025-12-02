import { prisma } from "../src/setup/prisma";
import bcrypt from "bcryptjs";

async function run() {
  const adminEmail = "admin@mess.local";
  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: { name: "Admin", email: adminEmail, password: await bcrypt.hash("admin123", 10) }
  });

  const students = [
    { name: "Alice", email: "alice@u.local", hostel: "A", year: 2, department: "CSE" },
    { name: "Bob", email: "bob@u.local", hostel: "B", year: 3, department: "ECE" },
    { name: "Cara", email: "cara@u.local", hostel: "A", year: 1, department: "ME" }
  ];
  for (const s of students) {
    await prisma.student.upsert({ where: { email: s.email }, update: {}, create: { ...s, password: await bcrypt.hash("password", 10) } });
  }

  const today = new Date();
  const meals: any[] = ["BREAKFAST", "LUNCH", "DINNER"].map((meal) => ({ date: today, mealType: meal, dishName: meal === "BREAKFAST" ? "Idli" : meal === "LUNCH" ? "Rice & Curry" : "Roti & Dal" }));
  for (const m of meals) {
    await prisma.menu.upsert({ where: { date_mealType: { date: m.date, mealType: m.mealType } }, update: { dishName: m.dishName }, create: m });
  }
}

run().then(() => {
  console.log("seed done");
  process.exit(0);
});
