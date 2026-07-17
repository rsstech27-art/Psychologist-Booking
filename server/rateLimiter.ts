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

/**
 * Stricter limiter for booking creation — 5 submissions per 10 min per IP.
 * Each accepted booking triggers at least one outbound email; this limits
 * how fast a single IP can use the form as a mail-bomb primitive (OWASP A04).
 */
export const bookingLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Слишком много запросов на запись. Пожалуйста, подождите 10 минут." },
});
