import { Router, Request, Response } from "express";
import { prisma } from "../../setup/prisma.js";
import { requireAuth } from "../../middleware/auth.js";
import { requireAdmin } from "../../middleware/auth.js";
import { requireStudent } from "../../middleware/auth.js";
import jwt from "jsonwebtoken";
import { z } from "zod";

const router = Router();

router.post("/toggle", requireAuth, async (req: Request, res: Response) => {
  const schema = z.object({ date: z.string(), mealType: z.enum(["BREAKFAST", "LUNCH", "DINNER"]), present: z.boolean() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid" });
  const { date, mealType, present } = parsed.data;
  const user = (req as any).user as { id: number };
  const d = new Date(date);
  const existing = await prisma.attendance.findUnique({ where: { studentId_date: { studentId: user.id, date: d } } });
  const data: any = { [mealType.toLowerCase()]: present };
  const record = existing
    ? await prisma.attendance.update({ where: { id: existing.id }, data })
    : await prisma.attendance.create({ data: { studentId: user.id, date: d, breakfast: false, lunch: false, dinner: false, ...data } });
  res.json(record);
});

router.get("/count", requireAuth, async (req: Request, res: Response) => {
  const date = req.query.date as string;
  const mealType = req.query.meal_type as "BREAKFAST" | "LUNCH" | "DINNER";
  if (!date || !mealType) return res.status(400).json({ error: "invalid" });
  const d = new Date(date);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  const where: any = { date: { gte: start, lt: end } };
  where[mealType.toLowerCase()] = true;
  const count = await prisma.attendance.count({ where });
  res.json({ count });
});

router.get("/list", requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const date = req.query.date as string;
  const mealType = req.query.meal_type as "BREAKFAST" | "LUNCH" | "DINNER";
  if (!date || !mealType) return res.status(400).json({ error: "invalid" });
  const d = new Date(date);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  const where: any = { date: { gte: start, lt: end } };
  where[mealType.toLowerCase()] = true;
  const list = await prisma.attendance.findMany({ where, include: { student: true } });
  res.json(list.map((r) => ({ id: r.student.id, name: r.student.name, email: r.student.email })));
});

router.get("/me", requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user as { id: number };
  const start = req.query.weekStart ? new Date(req.query.weekStart as string) : undefined;
  const end = start ? new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000) : undefined;
  const items = await prisma.attendance.findMany({ where: start && end ? { studentId: user.id, date: { gte: start, lte: end } } : { studentId: user.id }, orderBy: { date: "asc" } });
  res.json(items);
});

router.get("/qr/token", requireAuth, async (req: Request, res: Response) => {
  const role = (req as any).user.role;
  if (role !== "admin") return res.status(403).json({ error: "forbidden" });
  const date = req.query.date as string;
  const mealType = req.query.meal_type as "BREAKFAST" | "LUNCH" | "DINNER";
  if (!date || !mealType) return res.status(400).json({ error: "invalid" });
  const token = jwt.sign({ date, mealType, type: "qr" }, process.env.JWT_SECRET as string, { expiresIn: "30m" });
  res.json({ token });
});

router.post("/verify", requireAuth, requireStudent, async (req: Request, res: Response) => {
  const body = z.object({ token: z.string() });
  const parsed = body.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid" });
  try {
    const payload = jwt.verify(parsed.data.token, process.env.JWT_SECRET as string) as any;
    if (payload.type !== "qr") return res.status(400).json({ error: "invalid" });
    const dRaw = new Date(payload.date);
    const d = new Date(dRaw.getFullYear(), dRaw.getMonth(), dRaw.getDate());
    const mealType = payload.mealType as "BREAKFAST" | "LUNCH" | "DINNER";
    const user = (req as any).user as { id: number };
    const student = await prisma.student.findUnique({ where: { id: user.id } });
    if (!student) return res.status(403).json({ error: "not_registered" });
    const existing = await prisma.attendance.findUnique({ where: { studentId_date: { studentId: user.id, date: d } } });
    const data: any = { [mealType.toLowerCase()]: true };
    const record = existing
      ? await prisma.attendance.update({ where: { id: existing.id }, data })
      : await prisma.attendance.create({ data: { studentId: user.id, date: d, breakfast: false, lunch: false, dinner: false, ...data } });
    res.json({ ok: true, record });
  } catch (e) {
    res.status(400).json({ error: "invalid_token" });
  }
});

export default router;
