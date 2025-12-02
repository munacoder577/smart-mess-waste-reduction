import { Router } from "express";
import { prisma } from "../../setup/prisma.js";
import { requireAuth } from "../../middleware/auth.js";
import jwt from "jsonwebtoken";
import { z } from "zod";
const router = Router();
router.post("/toggle", requireAuth, async (req, res) => {
    const schema = z.object({ date: z.string(), mealType: z.enum(["BREAKFAST", "LUNCH", "DINNER"]), present: z.boolean() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: "invalid" });
    const { date, mealType, present } = parsed.data;
    const user = req.user;
    const d = new Date(date);
    const existing = await prisma.attendance.findUnique({ where: { studentId_date: { studentId: user.id, date: d } } });
    const data = { [mealType.toLowerCase()]: present };
    const record = existing
        ? await prisma.attendance.update({ where: { id: existing.id }, data })
        : await prisma.attendance.create({ data: { studentId: user.id, date: d, breakfast: false, lunch: false, dinner: false, ...data } });
    res.json(record);
});
router.get("/count", requireAuth, async (req, res) => {
    const date = req.query.date;
    const mealType = req.query.meal_type;
    if (!date || !mealType)
        return res.status(400).json({ error: "invalid" });
    const d = new Date(date);
    const count = await prisma.attendance.count({ where: { date: d, [mealType.toLowerCase()]: true } });
    res.json({ count });
});
router.get("/me", requireAuth, async (req, res) => {
    const user = req.user;
    const start = req.query.weekStart ? new Date(req.query.weekStart) : undefined;
    const end = start ? new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000) : undefined;
    const items = await prisma.attendance.findMany({ where: start && end ? { studentId: user.id, date: { gte: start, lte: end } } : { studentId: user.id }, orderBy: { date: "asc" } });
    res.json(items);
});
router.get("/qr/token", requireAuth, async (req, res) => {
    const role = req.user.role;
    if (role !== "admin")
        return res.status(403).json({ error: "forbidden" });
    const date = req.query.date;
    const mealType = req.query.meal_type;
    if (!date || !mealType)
        return res.status(400).json({ error: "invalid" });
    const token = jwt.sign({ date, mealType, type: "qr" }, process.env.JWT_SECRET, { expiresIn: "30m" });
    res.json({ token });
});
router.post("/verify", requireAuth, async (req, res) => {
    const body = z.object({ token: z.string() });
    const parsed = body.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: "invalid" });
    try {
        const payload = jwt.verify(parsed.data.token, process.env.JWT_SECRET);
        if (payload.type !== "qr")
            return res.status(400).json({ error: "invalid" });
        const d = new Date(payload.date);
        const mealType = payload.mealType;
        const user = req.user;
        const existing = await prisma.attendance.findUnique({ where: { studentId_date: { studentId: user.id, date: d } } });
        const data = { [mealType.toLowerCase()]: true };
        const record = existing
            ? await prisma.attendance.update({ where: { id: existing.id }, data })
            : await prisma.attendance.create({ data: { studentId: user.id, date: d, breakfast: false, lunch: false, dinner: false, ...data } });
        res.json({ ok: true, record });
    }
    catch (e) {
        res.status(400).json({ error: "invalid_token" });
    }
});
export default router;
