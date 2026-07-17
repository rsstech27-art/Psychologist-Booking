import { pgTable, text, integer, varchar, timestamp, json, boolean, primaryKey, uniqueIndex } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const services = pgTable("services", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  price: integer("price").notNull(),
  type: text("type").default("both").notNull(),
});

export const therapistSettings = pgTable("therapist_settings", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  workingHours: json("working_hours").notNull(),
  sessionDuration: integer("session_duration").default(50).notNull(),
  breakDuration: integer("break_duration").default(10).notNull(),
  officeAddress: varchar("office_address", { length: 500 }).default("ул. Пушкина, д. 10, офис 42").notNull(),
  contactEmail: varchar("contact_email", { length: 255 }),
  contactPhone: varchar("contact_phone", { length: 50 }),
});

export const bookings = pgTable("bookings", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  name: text("name").notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  email: varchar("email", { length: 255 }),
  serviceId: integer("service_id").references(() => services.id).notNull(),
  date: timestamp("date").notNull(),
  message: text("message"),
  status: text("status").default("pending").notNull(),
  sessionType: text("session_type").default("online").notNull(),
  consent: boolean("consent").default(false).notNull(),
  marketingConsent: boolean("marketing_consent").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  uniqueIndex("bookings_date_active_unique")
    .on(t.date)
    .where(sql`status NOT IN ('rejected', 'cancelled')`),
]);

export const posts = pgTable("posts", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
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

export const postReactions = pgTable("post_reactions", {
  postId: integer("post_id").references(() => posts.id, { onDelete: "cascade" }).notNull(),
  type: text("type").notNull(),
  count: integer("count").default(0).notNull(),
}, (t) => [primaryKey({ columns: [t.postId, t.type] })]);

export type PostReaction = typeof postReactions.$inferSelect;
export type ReactionCounts = Record<ReactionType, number>;

export const siteDocuments = pgTable("site_documents", {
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
