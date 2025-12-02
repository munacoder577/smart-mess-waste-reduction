import { Router, Request, Response } from "express";
import { prisma } from "../../setup/prisma.js";
import { requireAuth, requireAdmin } from "../../middleware/auth.js";

const router = Router();

router.post("/", requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const { date, mealType, wasteAmountKg, dishName, imageUrl } = req.body;
  if (!date || !mealType || !wasteAmountKg || !dishName) return res.status(400).json({ error: "invalid" });
  const d = new Date(date);
  const created = await prisma.waste.create({ data: { date: d, mealType, wasteAmountKg: Number(wasteAmountKg), dishName, imageUrl } });
  res.json(created);
});

router.get("/", requireAuth, async (req: Request, res: Response) => {
  const start = req.query.start ? new Date(req.query.start as string) : undefined;
  const end = req.query.end ? new Date(req.query.end as string) : undefined;
  const where = start && end ? { date: { gte: start, lte: end } } : undefined;
  const items = await prisma.waste.findMany({ where, orderBy: { date: "desc" } });
  res.json(items);
});

export default router;
