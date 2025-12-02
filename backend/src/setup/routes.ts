import { Router } from "express";
import authRoutes from "../modules/auth/routes.js";
import attendanceRoutes from "../modules/attendance/routes.js";
import menuRoutes from "../modules/menu/routes.js";
import ratingsRoutes from "../modules/ratings/routes.js";
import wasteRoutes from "../modules/waste/routes.js";
import predictRoutes from "../modules/predict/routes.js";
import reportsRoutes from "../modules/reports/routes.js";

export const router = Router();
router.use("/auth", authRoutes);
router.use("/attendance", attendanceRoutes);
router.use("/menu", menuRoutes);
router.use("/ratings", ratingsRoutes);
router.use("/waste", wasteRoutes);
router.use("/predict", predictRoutes);
router.use("/reports", reportsRoutes);
