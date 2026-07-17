import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { format, addMinutes, isBefore, parse } from "date-fns";
import { therapistSettings, type WorkingHours } from "@shared/schema";
import { db } from "./db";
import { sanitizeText, sanitizeRichText, sanitizeObject, sanitizeUrl } from "./sanitize";
import { sendBookingNotification, sendClientConfirmation } from "./mailer";
import { requireAdmin, handleAdminLogin, safeTokenCompare } from "./adminAuth";
import { loginLimiter, publicLimiter, bookingLimiter } from "./rateLimiter";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ─── Admin auth (rate-limited — OWASP A07) ───────────────────────────────
  app.post("/api/admin/login", loginLimiter, handleAdminLogin);

  // ─── Services ────────────────────────────────────────────────────────────

  app.get(api.services.list.path, async (req, res) => {
    const servicesList = await storage.getServices();
    res.json(servicesList);
  });

  app.post("/api/services", requireAdmin, async (req, res) => {
    try {
      const { insertServiceSchema } = await import("@shared/schema");
      const raw = insertServiceSchema.parse(req.body);
      const input = sanitizeObject(raw, []);
      const service = await storage.createService(input);
      res.status(201).json(service);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch("/api/services/:id", requireAdmin, async (req, res) => {
    try {
      const { insertServiceSchema } = await import("@shared/schema");
      const raw = insertServiceSchema.partial().parse(req.body);
      const input = sanitizeObject(raw, []);
      const service = await storage.updateService(Number(req.params.id), input);
      res.json(service);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete("/api/services/:id", requireAdmin, async (req, res) => {
    await storage.deleteService(Number(req.params.id));
    res.status(204).end();
  });

  // ─── Settings ─────────────────────────────────────────────────────────────

  app.get(api.settings.get.path, async (req, res) => {
    const settings = await storage.getSettings();
    res.json(settings);
  });

  // Accept "HH:mm" and legacy "HH:mm:ss" values (older data/manual DB edits),
  // normalized down to "HH:mm" — one malformed day shouldn't block saving the rest of the settings.
  const timeStr = z.string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, "Неверный формат времени, ожидается ЧЧ:ММ")
    .transform((v) => v.slice(0, 5));

  // FIX #2: validate settings payload — prevents infinite-loop DoS via sessionDuration=0
  const settingsPatchSchema = z.object({
    officeAddress:   z.string().max(500).optional(),
    contactEmail:    z.string().email().max(254).optional(),
    contactPhone:    z.string().max(50).optional(),
    // Ensure sessionDuration + breakDuration >= 1 so slot loop always terminates
    sessionDuration: z.number().int().min(1).max(480).optional(),
    breakDuration:   z.number().int().min(0).max(120).optional(),
    workingHours:    z.record(z.object({
      start:  timeStr,
      end:    timeStr,
      active: z.boolean(),
      breaks: z.array(z.object({
        start: timeStr,
        end:   timeStr,
      })).optional(),
    })).optional(),
  });
  app.patch(api.settings.get.path, requireAdmin, async (req, res) => {
    try {
      const body = settingsPatchSchema.parse(req.body);
      const sanitized = {
        ...body,
        ...(body.officeAddress !== undefined && { officeAddress: sanitizeText(body.officeAddress) }),
        ...(body.contactEmail  !== undefined && { contactEmail:  sanitizeText(body.contactEmail) }),
        ...(body.contactPhone  !== undefined && { contactPhone:  sanitizeText(body.contactPhone) }),
      };
      const updated = await storage.updateSettings(sanitized);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  // ─── Bookings ─────────────────────────────────────────────────────────────

  app.get(api.bookings.available.path, publicLimiter, async (req, res) => {
    const dateStr = sanitizeText(req.query.date);
    if (!dateStr) return res.status(400).json({ message: "Date is required" });

    const date = new Date(dateStr);
    const dayName = format(date, "eeee").toLowerCase();

    const settings = await storage.getSettings();
    const workingHours = settings.workingHours as WorkingHours;
    const dayConfig = workingHours[dayName];

    if (!dayConfig || !dayConfig.active) {
      return res.json([]);
    }

    const slots: string[] = [];
    let currentSlot = parse(dayConfig.start, "HH:mm", date);
    const endTime = parse(dayConfig.end, "HH:mm", date);

    const existingBookings = await storage.getBookings();
    const dayBookings = existingBookings.filter(
      (b) =>
        format(new Date(b.date), "yyyy-MM-dd") === dateStr &&
        b.status !== "rejected" &&
        b.status !== "cancelled"
    );

    const isInBreak = (time: Date): boolean => {
      if (!dayConfig.breaks) return false;
      return dayConfig.breaks.some((breakPeriod) => {
        const breakStart = parse(breakPeriod.start, "HH:mm", date);
        const breakEnd = parse(breakPeriod.end, "HH:mm", date);
        return !isBefore(time, breakStart) && isBefore(time, breakEnd);
      });
    };

    while (isBefore(currentSlot, endTime)) {
      const slotStr = format(currentSlot, "HH:mm");
      const isOccupied = dayBookings.some(
        (b) => format(new Date(b.date), "HH:mm") === slotStr
      );
      const isDuringBreak = isInBreak(currentSlot);

      if (!isOccupied && !isDuringBreak) {
        slots.push(slotStr);
      }

      currentSlot = addMinutes(
        currentSlot,
        settings.sessionDuration + settings.breakDuration
      );
    }

    res.json(slots);
  });

  app.get(api.bookings.list.path, requireAdmin, async (req, res) => {
    const bookingsList = await storage.getBookings();
    res.json(bookingsList);
  });

  app.post(api.bookings.create.path, bookingLimiter, async (req, res) => {
    try {
      const bodySchema = api.bookings.create.input.extend({
        serviceId: z.coerce.number(),
        date: z.coerce.date(),
      });
      const raw = bodySchema.parse(req.body);

      // Sanitize all string fields; keep typed fields (serviceId, date, booleans) as-is
      const input = {
        ...raw,
        name:    sanitizeText(raw.name),
        phone:   sanitizeText(raw.phone),
        email:   raw.email   ? sanitizeText(raw.email)   : raw.email,
        message: raw.message ? sanitizeText(raw.message) : raw.message,
      };

      // FIX #3: server-side consent enforcement (client-side check is bypassable)
      if (!input.consent) {
        return res.status(400).json({ message: "Необходимо дать согласие на обработку данных" });
      }

      // FIX #4: reject bookings in the past (client-side date guard is bypassable)
      const bookingDate = new Date(input.date);
      if (bookingDate <= new Date()) {
        return res.status(400).json({ message: "Нельзя записаться на прошедшее время" });
      }

      const settings = await storage.getSettings();
      const dayName = format(bookingDate, "eeee").toLowerCase();
      const workingHours = settings.workingHours as WorkingHours;
      const dayConfig = workingHours[dayName];

      if (!dayConfig || !dayConfig.active) {
        return res.status(400).json({ message: "Этот день не является рабочим" });
      }

      // FIX #1: verify the submitted time matches a server-computed valid slot.
      // Replicates the same logic used by GET /api/bookings/available so that a
      // direct HTTP request cannot bypass working-hours or break restrictions.
      const slotStart = parse(dayConfig.start, "HH:mm", bookingDate);
      const slotEnd   = parse(dayConfig.end,   "HH:mm", bookingDate);

      const isInBreak = (time: Date): boolean => {
        if (!dayConfig.breaks) return false;
        return dayConfig.breaks.some((bp) => {
          const bStart = parse(bp.start, "HH:mm", bookingDate);
          const bEnd   = parse(bp.end,   "HH:mm", bookingDate);
          return !isBefore(time, bStart) && isBefore(time, bEnd);
        });
      };

      let validSlot = false;
      let cursor = slotStart;
      while (isBefore(cursor, slotEnd)) {
        if (format(cursor, "HH:mm") === format(bookingDate, "HH:mm")) {
          if (!isInBreak(cursor)) validSlot = true;
          break;
        }
        cursor = addMinutes(cursor, settings.sessionDuration + settings.breakDuration);
      }

      if (!validSlot) {
        return res.status(400).json({ message: "Выбранное время не является доступным слотом" });
      }

      // Canonicalize to the exact slot start produced by the server (cursor has ss=0, ms=0
      // from date-fns parse). This ensures every booking for the same slot stores an
      // identical timestamp so the DB partial unique index reliably prevents duplicates
      // even when two concurrent requests arrive with different sub-minute timestamps
      // (e.g. 10:00:01 vs 10:00:59 — without this they would have distinct timestamps
      // and both would pass the unique constraint check).
      const canonicalInput = { ...input, date: cursor };

      const existingBookings = await storage.getBookings();
      const conflict = existingBookings.some(
        (b) =>
          format(new Date(b.date), "yyyy-MM-dd HH:mm") ===
            format(cursor, "yyyy-MM-dd HH:mm") &&
          b.status !== "rejected" &&
          b.status !== "cancelled"
      );

      if (conflict) {
        return res.status(400).json({ message: "Это время уже занято" });
      }

      // FIX #2: createBooking uses a DB-level partial unique constraint on date
      // (for non-cancelled/rejected bookings) to prevent race-condition double-bookings.
      // The storage layer catches the constraint violation and throws a typed error.
      let booking;
      try {
        booking = await storage.createBooking(canonicalInput);
      } catch (err: any) {
        if (err?.code === "SLOT_TAKEN") {
          return res.status(409).json({ message: "Это время уже занято" });
        }
        throw err;
      }
      res.status(201).json(booking);

      // Send email notification (non-blocking — don't await)
      const allServices = await storage.getServices();
      const service = allServices.find(s => s.id === input.serviceId);
      sendBookingNotification({
        name: booking.name,
        phone: booking.phone,
        email: booking.email,
        date: booking.date,
        sessionType: booking.sessionType,
        message: booking.message,
        serviceName: service?.name,
      }).catch(err => console.error("[mailer] Failed to send booking notification:", err));

      if (booking.email) {
        sendClientConfirmation({
          name: booking.name,
          email: booking.email,
          date: booking.date,
          sessionType: booking.sessionType,
          serviceName: service?.name,
          durationMinutes: service?.durationMinutes,
        }).catch(err => console.error("[mailer] Failed to send client confirmation:", err));
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  app.patch(api.bookings.update.path, requireAdmin, async (req, res) => {
    try {
      const input = api.bookings.update.input.parse(req.body);
      const booking = await storage.updateBooking(
        Number(req.params.id),
        input
      );
      res.json(booking);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  app.delete(api.bookings.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteBooking(Number(req.params.id));
    res.status(204).send();
  });

  // ─── Blog Posts ───────────────────────────────────────────────────────────

  app.get(api.posts.list.path, async (req, res) => {
    const wantsUnpublished = req.query.includeUnpublished === "true";
    if (wantsUnpublished) {
      const authHeader = req.headers["authorization"] ?? "";
      const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
      // FIX #1: use timing-safe comparison (same as requireAdmin middleware)
      if (!token || !safeTokenCompare(token, process.env.ADMIN_TOKEN!)) {
        return res.status(401).json({ message: "Unauthorized" });
      }
    }
    const allPosts = await storage.getPosts(wantsUnpublished);
    res.json(allPosts);
  });

  app.get(api.posts.get.path, async (req, res) => {
    const post = await storage.getPost(Number(req.params.id));
    if (!post) return res.status(404).json({ message: "Пост не найден" });

    // Unpublished posts visible only to admin (OWASP A01)
    if (!post.published) {
      const authHeader = req.headers["authorization"] ?? "";
      const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
      // FIX #1: use timing-safe comparison (same as requireAdmin middleware)
      if (!token || !safeTokenCompare(token, process.env.ADMIN_TOKEN!)) {
        return res.status(404).json({ message: "Пост не найден" });
      }
    }

    res.json(post);
  });

  app.post(api.posts.create.path, requireAdmin, async (req, res) => {
    try {
      const raw = api.posts.create.input.parse(req.body);
      const input = {
        ...raw,
        title:    sanitizeText(raw.title),
        excerpt:  sanitizeText(raw.excerpt),
        content:  sanitizeRichText(raw.content),
        imageUrl: raw.imageUrl ? sanitizeUrl(raw.imageUrl) : null,
      };
      const post = await storage.createPost(input);
      res.status(201).json(post);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  app.patch(api.posts.update.path, requireAdmin, async (req, res) => {
    try {
      const raw = api.posts.update.input.parse(req.body);
      const input = {
        ...raw,
        ...(raw.title    !== undefined && { title:    sanitizeText(raw.title) }),
        ...(raw.excerpt  !== undefined && { excerpt:  sanitizeText(raw.excerpt) }),
        ...(raw.content  !== undefined && { content:  sanitizeRichText(raw.content) }),
        ...(raw.imageUrl !== undefined && { imageUrl: raw.imageUrl ? sanitizeUrl(raw.imageUrl) : null }),
      };
      const post = await storage.updatePost(Number(req.params.id), input);
      res.json(post);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  app.delete(api.posts.delete.path, requireAdmin, async (req, res) => {
    await storage.deletePost(Number(req.params.id));
    res.status(204).end();
  });

  // ─── Post reactions ───────────────────────────────────────────────────────

  app.get("/api/posts/:id/reactions", async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Неверный id" });
    const post = await storage.getPost(id);
    if (!post || !post.published) return res.status(404).json({ message: "Пост не найден" });
    const counts = await storage.getReactions(id);
    res.json(counts);
  });

  app.post("/api/posts/:id/reactions/:type", publicLimiter, async (req, res) => {
    const { REACTION_TYPES } = await import("@shared/schema");
    const id = Number(req.params.id);
    const type = req.params.type;
    if (isNaN(id)) return res.status(400).json({ message: "Неверный id" });
    if (!(REACTION_TYPES as readonly string[]).includes(type)) {
      return res.status(400).json({ message: "Неверный тип реакции" });
    }
    const post = await storage.getPost(id);
    if (!post || !post.published) return res.status(404).json({ message: "Пост не найден" });
    const counts = await storage.addReaction(id, type as any);
    res.json(counts);
  });

  // ─── Site Documents (privacy policy, consent) ─────────────────────────────

  app.get("/api/documents/:key", async (req, res) => {
    const { key } = req.params;
    if (!["privacy", "consent"].includes(key)) {
      return res.status(404).json({ message: "Документ не найден" });
    }
    const doc = await storage.getDocument(key);
    res.json({ key, content: doc?.content ?? "" });
  });

  app.put("/api/documents/:key", requireAdmin, async (req, res) => {
    const { key } = req.params;
    if (!["privacy", "consent"].includes(key)) {
      return res.status(404).json({ message: "Документ не найден" });
    }
    const { content } = z.object({ content: z.string().max(100000) }).parse(req.body);
    const doc = await storage.upsertDocument(key, content);
    res.json(doc);
  });

  // Run seeding in the background — do NOT await here.
  // If the external DB is temporarily unreachable at startup the server must
  // still open port 5000; seeding will retry on the next deploy/restart.
  seedDatabase().catch((err) =>
    console.error("[seed] seedDatabase failed (non-fatal):", err)
  );

  return httpServer;
}

async function seedDatabase() {
  const existingServices = await storage.getServices();
  if (existingServices.length === 0) {
    await storage.createService({
      name: "Индивидуальная консультация",
      description:
        "Персональная сессия для работы с вашими запросами, тревогой или кризисными ситуациями.",
      durationMinutes: 60,
      price: 5000,
      type: "both",
    });
    await storage.createService({
      name: "Семейная консультация",
      description:
        "Работа с парами для разрешения конфликтов и улучшения взаимопонимания.",
      durationMinutes: 90,
      price: 8000,
      type: "offline",
    });
    await storage.createService({
      name: "Онлайн сессия",
      description:
        "Удобный формат консультации из любой точки мира через Zoom или Skype.",
      durationMinutes: 60,
      price: 4500,
      type: "online",
    });
  }

  const existingSettings = await db.select().from(therapistSettings);
  if (existingSettings.length === 0) {
    await db.insert(therapistSettings).values({
      sessionDuration: 50,
      breakDuration: 10,
      officeAddress: "ул. Пушкина, д. 10, офис 42",
      workingHours: {
        monday:    { start: "09:00", end: "18:00", active: true },
        tuesday:   { start: "09:00", end: "18:00", active: true },
        wednesday: { start: "09:00", end: "18:00", active: true },
        thursday:  { start: "09:00", end: "18:00", active: true },
        friday:    { start: "09:00", end: "18:00", active: true },
        saturday:  { start: "10:00", end: "14:00", active: false },
        sunday:    { start: "10:00", end: "14:00", active: false },
      },
    });
  }
}
