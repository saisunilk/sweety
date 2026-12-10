import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.ts";
import { errorHandler } from "./middleware/error.middleware.ts";
import { notFoundHandler } from "./middleware/not-found.middleware.ts";
import authRoutes from "./routes/auth.routes.ts";
import readingRoutes from "./routes/reading.routes.ts";
import reportRoutes from "./routes/report.routes.ts";

const app = express();
app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
