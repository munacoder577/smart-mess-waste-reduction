import { Router } from "express";
import { prisma } from "../../setup/prisma.js";
import { requireAuth } from "../../middleware/auth.js";
const router = Router();
router.post("/", requireAuth, async (req, res) => {
    const { menuId, rating, wantAgain } = req.body;
    if (!menuId || !rating)
        return res.status(400).json({ error: "invalid" });
    const user = req.user;
    const created = await prisma.dishRating.create({ data: { studentId: user.id, menuId, rating, wantAgain: !!wantAgain } });
    res.json(created);
});
router.get("/preferences", requireAuth, async (req, res) => {
    const start = req.query.start ? new Date(req.query.start) : undefined;
    const end = req.query.end ? new Date(req.query.end) : undefined;
    const ratings = await prisma.dishRating.findMany({
        where: start && end ? { menu: { date: { gte: start, lte: end } } } : undefined,
        include: { menu: true }
    });
    const map = {};
    for (const r of ratings) {
        const key = r.menu.dishName;
        if (!map[key])
            map[key] = { count: 0, sum: 0, wantAgain: 0 };
        map[key].count++;
        map[key].sum += r.rating;
        map[key].wantAgain += r.wantAgain ? 1 : 0;
    }
    const result = Object.entries(map).map(([dishName, v]) => ({ dishName, avgRating: v.sum / v.count, wantAgainCount: v.wantAgain }));
    res.json(result);
});
export default router;
