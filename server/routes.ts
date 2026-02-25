import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.services.list.path, async (req, res) => {
    const servicesList = await storage.getServices();
    res.json(servicesList);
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
}
