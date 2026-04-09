import type { Request, Response, NextFunction } from "express";

const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

if (!ADMIN_TOKEN) {
  throw new Error("ADMIN_TOKEN env var is not set. Admin routes will not work.");
}

/**
 * Middleware: blocks the request with 401 unless the correct
 * Authorization: Bearer <ADMIN_TOKEN> header is present.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"] ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token || token !== ADMIN_TOKEN) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

/**
 * Lightweight verify endpoint: POST /api/admin/login
 * Body: { token: string }
 * Returns 200 on success, 401 on failure.
 */
export function handleAdminLogin(req: Request, res: Response) {
  const { token } = req.body ?? {};
  if (token && token === ADMIN_TOKEN) {
    return res.json({ ok: true });
  }
  return res.status(401).json({ message: "Неверный токен доступа" });
}
