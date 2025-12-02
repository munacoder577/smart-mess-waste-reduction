import { Router, Request, Response } from "express";
import { prisma } from "../../setup/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { Request as ExpressRequest } from "express";
import { requireAuth } from "../../middleware/auth.js";

const router = Router();

router.post("/register", async (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string(),
    email: z.string().email(),
    password: z.string().min(6),
    hostel: z.string(),
    year: z.number().int(),
    department: z.string()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid" });
  const { name, email, password, hostel, year, department } = parsed.data;
  const existing = await prisma.student.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "exists" });
  const hash = await bcrypt.hash(password, 10);
  const created = await prisma.student.create({
    data: { name, email, password: hash, hostel, year, department }
  });
  const token = jwt.sign({ id: created.id, role: "student" }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
  res.json({ token });
});

router.post("/login", async (req: Request, res: Response) => {
  const schema = z.object({ email: z.string().email(), password: z.string(), role: z.enum(["student", "admin"]).optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid" });
  const { email, password, role } = parsed.data;
  if (role === "admin") {
    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin) return res.status(404).json({ error: "not_found" });
    const ok = await bcrypt.compare(password, admin.password);
    if (!ok) return res.status(401).json({ error: "bad_credentials" });
    const token = jwt.sign({ id: admin.id, role: "admin" }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
    return res.json({ token });
  }
  const student = await prisma.student.findUnique({ where: { email } });
  if (!student) return res.status(404).json({ error: "not_found" });
  const ok = await bcrypt.compare(password, student.password);
  if (!ok) return res.status(401).json({ error: "bad_credentials" });
  const token = jwt.sign({ id: student.id, role: "student" }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
  res.json({ token });
});

router.post("/admin/register", async (req: Request, res: Response) => {
  const schema = z.object({ name: z.string(), email: z.string().email(), password: z.string().min(6) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid" });
  const count = await prisma.adminUser.count();
  if (count > 0) {
    const header = (req as ExpressRequest).headers.authorization;
    if (!header) return res.status(403).json({ error: "forbidden" });
    const token = header.replace("Bearer ", "");
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET as string) as { role: string };
      if (payload.role !== "admin") return res.status(403).json({ error: "forbidden" });
    } catch (e) {
      return res.status(403).json({ error: "forbidden" });
    }
  }
  const { name, email, password } = parsed.data;
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "exists" });
  const hash = await bcrypt.hash(password, 10);
  const created = await prisma.adminUser.create({ data: { name, email, password: hash } });
  const token = jwt.sign({ id: created.id, role: "admin" }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
  res.json({ token });
});

router.get("/me", requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user as { id: number; role: "student" | "admin" };
  if (user.role === "student") {
    const s = await prisma.student.findUnique({ where: { id: user.id }, select: { id: true, name: true, email: true, hostel: true, year: true, department: true, createdAt: true } });
    return res.json(s);
  }
  const a = await prisma.adminUser.findUnique({ where: { id: user.id }, select: { id: true, name: true, email: true, createdAt: true } });
  res.json(a);
});

export default router;
