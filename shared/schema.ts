import { mysqlTable, text, int, varchar, timestamp, json, boolean, primaryKey, mysqlEnum } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const services = mysqlTable("services", {
  id: int("id").autoincrement().primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  durationMinutes: int("duration_minutes").notNull(),
  price: int("price").notNull(),
  type: mysqlEnum("type", ["online", "offline", "both"]).default("both").notNull(),
});

export const therapistSettings = mysqlTable("therapist_settings", {
  id: int("id").autoincrement().primaryKey(),
  workingHours: json("working_hours").notNull(),
  sessionDuration: int("session_duration").default(50).notNull(),
  breakDuration: int("break_duration").default(10).notNull(),
  officeAddress: varchar("office_address", { length: 500 }).default("ул. Пушкина, д. 10, офис 42").notNull(),
  contactEmail: varchar("contact_email", { length: 255 }),
  contactPhone: varchar("contact_phone", { length: 50 }),
});

export const bookings = mysqlTable("bookings", {
  id: int("id").autoincrement().primaryKey(),
  name: text("name").notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  email: varchar("email", { length: 255 }),
  serviceId: int("service_id").references(() => services.id).notNull(),
  date: timestamp("date").notNull(),
  message: text("message"),
  status: mysqlEnum("status", ["pending", "confirmed", "rejected", "completed", "cancelled"]).default("pending").notNull(),
  sessionType: mysqlEnum("session_type", ["online", "offline"]).default("online").notNull(),
  consent: boolean("consent").default(false).notNull(),
  marketingConsent: boolean("marketing_consent").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const posts = mysqlTable("posts", {
  id: int("id").autoincrement().primaryKey(),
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

export const postReactions = mysqlTable("post_reactions", {
  postId: int("post_id").references(() => posts.id, { onDelete: "cascade" }).notNull(),
  type: mysqlEnum("type", REACTION_TYPES).notNull(),
  count: int("count").default(0).notNull(),
}, (t) => [primaryKey({ columns: [t.postId, t.type] })]);

export type PostReaction = typeof postReactions.$inferSelect;
export type ReactionCounts = Record<ReactionType, number>;

export const siteDocuments = mysqlTable("site_documents", {
  key: varchar("key", { length: 255 }).primaryKey(),
  content: text("content").notNull(),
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
