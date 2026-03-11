import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import { errorHandler } from "./server/middleware/errorMiddleware.js";
import authRoutes from "./server/routes/authRoutes.js";
import expenseRoutes from "./server/routes/expenseRoutes.js";
import analyticsRoutes from "./server/routes/analyticsRoutes.js";
import budgetRoutes from "./server/routes/budgetRoutes.js";
import { apiRateLimiter } from "./server/middleware/rateLimitMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Validate Environment Variables
const requiredEnvVars = ['JWT_SECRET'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error(`FATAL ERROR: Missing environment variables: ${missingEnvVars.join(', ')}`);
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
  console.warn('Using default values for development. Please set these in production.');
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  // Security & Logging
  app.use(helmet({
    contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
    crossOriginEmbedderPolicy: false,
  }));
  app.use(cors()); 
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  app.use(express.json({ limit: '10kb' })); // Security: Limit body size to prevent DoS
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));
  app.use(apiRateLimiter); // Security: Rate limiting to prevent abuse

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/expenses", expenseRoutes);
  app.use("/api/analytics", analyticsRoutes);
  app.use("/api/budgets", budgetRoutes);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  // Error Handling - Final middleware
  app.use(errorHandler);

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
