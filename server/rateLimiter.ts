import rateLimit from "express-rate-limit";

/** Strict limiter for admin login — 10 attempts per 15 min (OWASP A07) */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Слишком много попыток. Попробуйте через 15 минут." },
});

/** General limiter for public endpoints — 60 req/min per IP (OWASP A04) */
export const publicLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Слишком много запросов. Подождите немного." },
});
