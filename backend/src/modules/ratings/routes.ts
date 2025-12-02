import { Router, Request, Response } from "express";
import { prisma } from "../../setup/prisma.js";
import { requireAuth } from "../../middleware/auth.js";

const router = Router();

router.post("/", requireAuth, async (req: Request, res: Response) => {
  const { menuId, rating, wantAgain } = req.body;
  if (!menuId || !rating) return res.status(400).json({ error: "invalid" });
  const user = (req as any).user as { id: number };
  const existing = await prisma.dishRating.findFirst({ where: { studentId: user.id, menuId } });
  if (existing) {
    const updated = await prisma.dishRating.update({ where: { id: existing.id }, data: { rating, wantAgain: !!wantAgain } });
    return res.json(updated);
  }
  const created = await prisma.dishRating.create({ data: { studentId: user.id, menuId, rating, wantAgain: !!wantAgain } });
  res.json(created);
});

router.get("/preferences", requireAuth, async (req: Request, res: Response) => {
  const start = req.query.start ? new Date(req.query.start as string) : undefined;
  const end = req.query.end ? new Date(req.query.end as string) : undefined;
  const ratings = await prisma.dishRating.findMany({
    where: start && end ? { menu: { date: { gte: start, lte: end } } } : undefined,
    include: { menu: true }
  });
  const map: Record<string, { count: number; sum: number; wantAgain: number }> = {};
  for (const r of ratings) {
    const key = r.menu.dishName;
    if (!map[key]) map[key] = { count: 0, sum: 0, wantAgain: 0 };
    map[key].count++;
    map[key].sum += r.rating;
    map[key].wantAgain += r.wantAgain ? 1 : 0;
  }
  const result = Object.entries(map).map(([dishName, v]) => ({ dishName, avgRating: v.sum / v.count, wantAgainCount: v.wantAgain }));
  res.json(result);
});

router.get("/me/day", requireAuth, async (req: Request, res: Response) => {
  const dateStr = req.query.date as string;
  const mealType = req.query.meal_type as "BREAKFAST" | "LUNCH" | "DINNER";
  if (!dateStr || !mealType) return res.status(400).json({ error: "invalid" });
  const user = (req as any).user as { id: number };
  const dRaw = new Date(dateStr);
  const start = new Date(dRaw.getFullYear(), dRaw.getMonth(), dRaw.getDate());
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  const menu = await prisma.menu.findFirst({ where: { date: { gte: start, lt: end }, mealType } });
  if (!menu) return res.json({ menu: null, rating: null });
  const rating = await prisma.dishRating.findFirst({ where: { studentId: user.id, menuId: menu.id } });
  res.json({ menu, rating });
});

router.delete("/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: "invalid" });
  const user = (req as any).user as { id: number };
  const existing = await prisma.dishRating.findUnique({ where: { id } });
  if (!existing || existing.studentId !== user.id) return res.status(403).json({ error: "forbidden" });
  const deleted = await prisma.dishRating.delete({ where: { id } });
  res.json(deleted);
});

export default router;
