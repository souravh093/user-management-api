import express, { Application, NextFunction, Request, Response } from "express";
import { testConnection } from "./db/connection";
import { HealthStatus } from "./types";
import usersRouter from "./routes/users";

const app: Application = express();
const PORT: number = Number(process.env.PORT || 3000);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.get("/health", async (req: Request, res: Response) => {
  const dbConnected = await testConnection();

  const health: HealthStatus = {
    status: dbConnected ? "ok" : "degraded",
    environment: process.env.NODE_ENV || "development",
    database: dbConnected ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };

  res.status(dbConnected ? 200 : 503).json(health);
});

app.use("/api/users", usersRouter)
