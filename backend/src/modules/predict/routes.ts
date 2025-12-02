import { Router, Request, Response } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { predictAttendanceAndWaste } from "./service.js";

const router = Router();

router.get("/", requireAuth, async (req: Request, res: Response) => {
  const date = req.query.date as string;
  const mealType = req.query.meal_type as "BREAKFAST" | "LUNCH" | "DINNER";
  if (!date || !mealType) return res.status(400).json({ error: "invalid" });
  const d = new Date(date);
  const result = await predictAttendanceAndWaste(d, mealType);
  res.json(result);
});

export default router;
