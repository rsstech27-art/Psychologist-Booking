import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import helmet from "helmet";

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
// FIX #5: tighten CSP in production — remove unsafe-eval; keep it only in dev
const isProd = process.env.NODE_ENV === "production";
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: isProd
          ? ["'self'", "'unsafe-inline'"]              // no unsafe-eval in prod
          : ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Vite HMR needs it in dev
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", "data:"],
        objectSrc: ["'none'"],
        frameSrc: ["'none'"],
        // FIX #5: block mixed-content and upgrade to HTTPS in prod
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
  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;

    // FIX #6: never send internal error details to clients in production.
    // Stack traces / DB error messages can leak schema and query structure (OWASP A09).
    console.error("Unhandled error:", err);

    if (res.headersSent) {
      return next(err);
    }

    const message =
      status < 500
        ? (err.message || "Bad Request")     // 4xx: safe to echo client-caused errors
        : "Внутренняя ошибка сервера";        // 5xx: always generic in prod & dev

    return res.status(status).json({ message });
  });

  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  const port = parseInt(process.env.PORT || "5000", 10);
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
})();
