import { Router } from "express";
import { prisma } from "../../setup/prisma.js";
import { requireAuth, requireAdmin } from "../../middleware/auth.js";
const router = Router();
router.get("/export", requireAuth, requireAdmin, async (req, res) => {
    const type = req.query.type || "attendance";
    const start = req.query.start ? new Date(req.query.start) : undefined;
    const end = req.query.end ? new Date(req.query.end) : undefined;
    let rows = [];
    if (type === "attendance") {
        rows = await prisma.attendance.findMany({ where: start && end ? { date: { gte: start, lte: end } } : undefined });
    }
    else if (type === "waste") {
        rows = await prisma.waste.findMany({ where: start && end ? { date: { gte: start, lte: end } } : undefined });
    }
    const csv = [Object.keys(rows[0] || {}).join(",")].concat(rows.map(r => Object.values(r).join(","))).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.send(csv);
});
export default router;
