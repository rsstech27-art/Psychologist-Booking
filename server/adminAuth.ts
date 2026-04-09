import type { Request, Response, NextFunction } from "express";
import { timingSafeEqual } from "crypto";

const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

if (!ADMIN_TOKEN) {
  throw new Error("ADMIN_TOKEN env var is not set. Admin routes will not work.");
}

/**
 * Constant-time token comparison to prevent timing attacks (OWASP A02).
 */
export function safeTokenCompare(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, "utf8");
    const bufB = Buffer.from(b, "utf8");
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/**
 * Middleware: blocks the request with 401 unless the correct
 * Authorization: Bearer <ADMIN_TOKEN> header is present.
 * Uses timing-safe comparison to prevent timing attacks.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"] ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token || !safeTokenCompare(token, ADMIN_TOKEN!)) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

/**
 * POST /api/admin/login
 * Body: { token: string }
 * Returns 200 on success, 401 on failure.
 * Rate-limited in index.ts via loginLimiter.
 */
export function handleAdminLogin(req: Request, res: Response) {
  const { token } = req.body ?? {};
  if (typeof token === "string" && safeTokenCompare(token, ADMIN_TOKEN!)) {
    return res.json({ ok: true });
  }
  return res.status(401).json({ message: "Неверный токен доступа" });
}
