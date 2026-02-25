import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  price: integer("price").notNull(),
});

export const therapistSettings = pgTable("therapist_settings", {
  id: serial("id").primaryKey(),
  // { "monday": { "start": "09:00", "end": "18:00", "active": true }, ... }
  workingHours: jsonb("working_hours").notNull(),
  // duration and breaks are service-specific or global, lets keep global for now as requested
  sessionDuration: integer("session_duration").default(50).notNull(),
  breakDuration: integer("break_duration").default(10).notNull(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  serviceId: integer("service_id").references(() => services.id).notNull(),
  date: timestamp("date").notNull(),
  message: text("message"),
  status: text("status", { enum: ["pending", "confirmed", "rejected"] }).default("pending").notNull(),
});

export const bookingsRelations = relations(bookings, ({ one }) => ({
  service: one(services, {
    fields: [bookings.serviceId],
    references: [services.id],
  }),
}));

export const insertServiceSchema = createInsertSchema(services).omit({ id: true });
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Service = typeof services.$inferSelect;

export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, status: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

export type CreateBookingRequest = InsertBooking;
export type UpdateBookingRequest = Partial<InsertBooking> & { status?: string };
export type ServiceResponse = Service;
export type BookingResponse = Booking;

export type WorkingDay = { start: string, end: string, active: boolean };
export type WorkingHours = Record<string, WorkingDay>;
export type TherapistSettings = typeof therapistSettings.$inferSelect;
