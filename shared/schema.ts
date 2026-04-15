import { pgSchema, text, serial, integer, timestamp, jsonb, boolean, primaryKey } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const marinaSchema = pgSchema("marina_site");

export const services = marinaSchema.table("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  price: integer("price").notNull(),
  type: text("type", { enum: ["online", "offline", "both"] }).default("both").notNull(),
});

export const therapistSettings = marinaSchema.table("therapist_settings", {
  id: serial("id").primaryKey(),
  workingHours: jsonb("working_hours").notNull(),
  sessionDuration: integer("session_duration").default(50).notNull(),
  breakDuration: integer("break_duration").default(10).notNull(),
  officeAddress: text("office_address").default("ул. Пушкина, д. 10, офис 42").notNull(),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
});

export const bookings = marinaSchema.table("bookings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  serviceId: integer("service_id").references(() => services.id).notNull(),
  date: timestamp("date").notNull(),
  message: text("message"),
  status: text("status", { enum: ["pending", "confirmed", "rejected", "completed", "cancelled"] }).default("pending").notNull(),
  sessionType: text("session_type", { enum: ["online", "offline"] }).default("online").notNull(),
  consent: boolean("consent").default(false).notNull(),
  marketingConsent: boolean("marketing_consent").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const posts = marinaSchema.table("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  excerpt: text("excerpt").notNull(),
  imageUrl: text("image_url"),
  published: boolean("published").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const REACTION_TYPES = ["happy", "fire", "sad", "angry"] as const;
export type ReactionType = typeof REACTION_TYPES[number];

export const postReactions = marinaSchema.table("post_reactions", {
  postId: integer("post_id").references(() => posts.id, { onDelete: "cascade" }).notNull(),
  type: text("type", { enum: REACTION_TYPES }).notNull(),
  count: integer("count").default(0).notNull(),
}, (t) => [primaryKey({ columns: [t.postId, t.type] })]);

export type PostReaction = typeof postReactions.$inferSelect;
export type ReactionCounts = Record<ReactionType, number>;

export const siteDocuments = marinaSchema.table("site_documents", {
  key: text("key").primaryKey(),
  content: text("content").notNull().default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type SiteDocument = typeof siteDocuments.$inferSelect;

export const bookingsRelations = relations(bookings, ({ one }) => ({
  service: one(services, {
    fields: [bookings.serviceId],
    references: [services.id],
  }),
}));

export const insertServiceSchema = createInsertSchema(services).omit({ id: true });
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Service = typeof services.$inferSelect;

export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, status: true, createdAt: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

export const insertPostSchema = createInsertSchema(posts).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

export type CreateBookingRequest = InsertBooking;
export type UpdateBookingRequest = Partial<InsertBooking> & { status?: string };
export type ServiceResponse = Service;
export type BookingResponse = Booking;

export type Break = { start: string, end: string };
export type WorkingDay = { start: string, end: string, active: boolean, breaks?: Break[] };
export type WorkingHours = Record<string, WorkingDay>;
export type TherapistSettings = typeof therapistSettings.$inferSelect;
