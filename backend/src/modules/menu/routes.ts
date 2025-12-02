import { Router, Request, Response } from "express";
import { prisma } from "../../setup/prisma.js";
import { requireAuth, requireAdmin } from "../../middleware/auth.js";

const router = Router();

router.get("/week", requireAuth, async (req: Request, res: Response) => {
  const start = req.query.start ? new Date(req.query.start as string) : undefined;
  const end = start ? new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000) : undefined;
  const items = await prisma.menu.findMany({ where: start && end ? { date: { gte: start, lte: end } } : undefined, orderBy: { date: "asc" } });
  res.json(items);
});

router.post("/", requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const { date, mealType, dishName } = req.body;
  if (!date || !mealType || !dishName) return res.status(400).json({ error: "invalid" });
  const d = new Date(date);
  const item = await prisma.menu.upsert({
    where: { date_mealType: { date: d, mealType } },
    update: { dishName },
    create: { date: d, mealType, dishName }
  });
  res.json(item);
});

router.delete("/:id", requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: "invalid" });
  try {
    const deleted = await prisma.menu.delete({ where: { id } });
    res.json(deleted);
  } catch (e) {
    res.status(404).json({ error: "not_found" });
  }
});

export default router;
