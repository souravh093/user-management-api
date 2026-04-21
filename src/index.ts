import express, { Application, NextFunction, Request, Response } from "express";
import { pool, testConnection } from "./db/connection";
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

app.get("/", (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Welcome to the User Management API!",
  });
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

app.use("/api/users", usersRouter);

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.log("Unhandled error: ", error);

  res.status(500).json({
    success: false,
    error: "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
});

const shutdown = async (signal: string) => {
  console.log(`\n${signal} received — shutting down gracefully...`);
  await pool.end();

  console.log("✅ Database pool closed");
  process.exit(0);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

const start = async (): Promise<void> => {
  console.log("Connecting to database...");

  let retries = 5;
  while (retries > 0) {
    const connected = await testConnection();
    if (connected) break;

    retries--;
    if (retries === 0) {
      console.error("❌ Could not connect to database after 5 attempts");
      process.exit(1);
    }
    console.log(`⏳ Retrying database connection... (${retries} left)`);
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 Server started successfully!`);
    console.log(`✅ Listening on http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
    console.log(`🗄️  Database: connected`);
    console.log(`\n📋 Available routes:`);
    console.log(`   GET  /health`);
    console.log(`   GET  /api/users`);
    console.log(`   GET  /api/users/:id`);
    console.log(`   POST /api/users`);
    console.log(`   PUT  /api/users/:id`);
    console.log(`   DELETE /api/users/:id`);
  });
};

start();
