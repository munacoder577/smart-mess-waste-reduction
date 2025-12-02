import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

export type AuthUser = { id: number; role: "student" | "admin" };

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: "no_auth" });
  const token = header.replace("Bearer ", "");
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as AuthUser;
    (req as any).user = payload;
    next();
  } catch (e) {
    res.status(401).json({ error: "invalid_token" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user as AuthUser | undefined;
  if (!user || user.role !== "admin") return res.status(403).json({ error: "forbidden" });
  next();
}

export function requireStudent(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user as AuthUser | undefined;
  if (!user || user.role !== "student") return res.status(403).json({ error: "student_only" });
  next();
}
