import dotenv from "dotenv";
dotenv.config();
import express, { Request, Response } from "express";
import cors from "cors";
import path, { dirname } from "path";
import { fileURLToPath } from "url";
import { router } from "./setup/routes.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", router);

// Static hosting for built frontends
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const studentDist = path.resolve(__dirname, "../../apps/student/dist");
const adminDist = path.resolve(__dirname, "../../apps/admin/dist");

app.use("/admin", express.static(adminDist));
app.get("/admin/*", (_req: Request, res: Response) => {
  res.sendFile(path.join(adminDist, "index.html"));
});

app.use(express.static(studentDist));
app.get("*", (_req: Request, res: Response) => {
  res.sendFile(path.join(studentDist, "index.html"));
});

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  console.log(`backend listening on port ${port}`);
});
