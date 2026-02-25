import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { format, addMinutes, isBefore, startOfDay, endOfDay, parse } from "date-fns";
import { therapistSettings, type WorkingHours } from "@shared/schema";
import { db } from "./db";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.services.list.path, async (req, res) => {
    const servicesList = await storage.getServices();
    res.json(servicesList);
  });

  app.get(api.settings.get.path, async (req, res) => {
    const settings = await storage.getSettings();
    res.json(settings);
  });

  app.get(api.bookings.available.path, async (req, res) => {
    const dateStr = req.query.date as string;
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
    const [startH, startM] = dayConfig.start.split(":").map(Number);
    const [endH, endM] = dayConfig.end.split(":").map(Number);
    
    let currentSlot = parse(dayConfig.start, "HH:mm", date);
    const endTime = parse(dayConfig.end, "HH:mm", date);
    
    const existingBookings = await storage.getBookings();
    const dayBookings = existingBookings.filter(b => 
      format(new Date(b.date), "yyyy-MM-dd") === dateStr && b.status !== "rejected"
    );

    while (isBefore(currentSlot, endTime)) {
      const slotStr = format(currentSlot, "HH:mm");
      const isOccupied = dayBookings.some(b => format(new Date(b.date), "HH:mm") === slotStr);
      
      if (!isOccupied) {
        slots.push(slotStr);
      }
      
      currentSlot = addMinutes(currentSlot, settings.sessionDuration + settings.breakDuration);
    }

    res.json(slots);
  });

  app.get(api.bookings.list.path, async (req, res) => {
    const bookingsList = await storage.getBookings();
    res.json(bookingsList);
  });

  app.post(api.bookings.create.path, async (req, res) => {
    try {
      const bodySchema = api.bookings.create.input.extend({
        serviceId: z.coerce.number(),
        date: z.coerce.date()
      });
      const input = bodySchema.parse(req.body);
      
      // Validation: check if slot is still available
      const settings = await storage.getSettings();
      const bookingDate = new Date(input.date);
      const dayName = format(bookingDate, "eeee").toLowerCase();
      const workingHours = settings.workingHours as WorkingHours;
      const dayConfig = workingHours[dayName];
      
      if (!dayConfig || !dayConfig.active) {
        return res.status(400).json({ message: "Этот день не является рабочим" });
      }

      const slotTime = format(bookingDate, "HH:mm");
      const existingBookings = await storage.getBookings();
      const conflict = existingBookings.some(b => 
        format(new Date(b.date), "yyyy-MM-dd HH:mm") === format(bookingDate, "yyyy-MM-dd HH:mm") && 
        b.status !== "rejected"
      );

      if (conflict) {
        return res.status(400).json({ message: "Это время уже занято" });
      }

      const booking = await storage.createBooking(input);
      res.status(201).json(booking);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.bookings.update.path, async (req, res) => {
    try {
      const input = api.bookings.update.input.parse(req.body);
      const booking = await storage.updateBooking(Number(req.params.id), input);
      res.json(booking);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Seed data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingServices = await storage.getServices();
  if (existingServices.length === 0) {
    await storage.createService({
      name: "Индивидуальная консультация",
      description: "Персональная сессия для работы с вашими запросами, тревогой или кризисными ситуациями.",
      durationMinutes: 60,
      price: 5000,
    });
    await storage.createService({
      name: "Семейная консультация",
      description: "Работа с парами для разрешения конфликтов и улучшения взаимопонимания.",
      durationMinutes: 90,
      price: 8000,
    });
    await storage.createService({
      name: "Онлайн сессия",
      description: "Удобный формат консультации из любой точки мира через Zoom или Skype.",
      durationMinutes: 60,
      price: 4500,
    });
  }

  const existingSettings = await db.select().from(therapistSettings);
  if (existingSettings.length === 0) {
    await db.insert(therapistSettings).values({
      sessionDuration: 50,
      breakDuration: 10,
      workingHours: {
        monday: { start: "09:00", end: "18:00", active: true },
        tuesday: { start: "09:00", end: "18:00", active: true },
        wednesday: { start: "09:00", end: "18:00", active: true },
        thursday: { start: "09:00", end: "18:00", active: true },
        friday: { start: "09:00", end: "18:00", active: true },
        saturday: { start: "10:00", end: "14:00", active: false },
        sunday: { start: "10:00", end: "14:00", active: false },
      }
    });
  }
}
