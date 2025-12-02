import jwt from "jsonwebtoken";
export function requireAuth(req, res, next) {
    const header = req.headers.authorization;
    if (!header)
        return res.status(401).json({ error: "no_auth" });
    const token = header.replace("Bearer ", "");
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.user = payload;
        next();
    }
    catch (e) {
        res.status(401).json({ error: "invalid_token" });
    }
}
export function requireAdmin(req, res, next) {
    const user = req.user;
    if (!user || user.role !== "admin")
        return res.status(403).json({ error: "forbidden" });
    next();
}
