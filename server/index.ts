process.env.TZ = "Asia/Vladivostok";

import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import helmet from "helmet";

// ── Catch unhandled errors so they always appear in deployment logs ───────────
process.on("uncaughtException", (err) => {
  console.error("[startup] uncaughtException:", err);
  process.exit(1);
});
process.on("unhandledRejection", (reason) => {
  console.error("[startup] unhandledRejection:", reason);
  process.exit(1);
});

const app = express();
const httpServer = createServer(app);

// ── Trust reverse proxy — required for rate-limiter to use real client IP ────
app.set("trust proxy", 1);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

// ── Security headers (OWASP A05) ─────────────────────────────────────────────
const isProd = process.env.NODE_ENV === "production";
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: isProd
          ? ["'self'", "'unsafe-inline'"]
          : ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", "data:"],
        objectSrc: ["'none'"],
        frameSrc: ["'none'"],
        ...(isProd && { upgradeInsecureRequests: [] }),
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

// ── Request body size limit — prevents memory exhaustion (OWASP A04) ─────────
app.use(
  express.json({
    limit: "50kb",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: false, limit: "50kb" }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

// ── Request logger — response bodies NOT logged (OWASP A09 / privacy) ────────
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      log(`${req.method} ${path} ${res.statusCode} in ${duration}ms`);
    }
  });

  next();
});

(async () => {
  try {
    console.log("[startup] NODE_ENV:", process.env.NODE_ENV);
    console.log("[startup] PORT env:", process.env.PORT);
    console.log("[startup] ADMIN_TOKEN set:", !!process.env.ADMIN_TOKEN);
    console.log("[startup] MARINA_DB_URL set:", !!process.env.MARINA_DB_URL);

    console.log("[startup] registering routes...");
    await registerRoutes(httpServer, app);
    console.log("[startup] routes registered");

    app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      console.error("Unhandled error:", err);
      if (res.headersSent) {
        return next(err);
      }
      const message =
        status < 500
          ? (err.message || "Bad Request")
          : "Внутренняя ошибка сервера";
      return res.status(status).json({ message });
    });

    if (process.env.NODE_ENV === "production") {
      console.log("[startup] setting up static serving...");
      serveStatic(app);
      console.log("[startup] static serving ready");
    } else {
      const { setupVite } = await import("./vite");
      await setupVite(httpServer, app);
    }

    const port = parseInt(process.env.PORT || "5000", 10);
    console.log("[startup] binding to port", port);
    httpServer.listen(
      {
        port,
        host: "0.0.0.0",
        reusePort: true,
      },
      () => {
        log(`serving on port ${port}`);
      }
    );
  } catch (err) {
    console.error("[startup] FATAL ERROR during startup:", err);
    process.exit(1);
  }
})();
