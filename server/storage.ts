import { db } from "./db";
import {
  services, bookings, therapistSettings, posts, siteDocuments, postReactions,
  REACTION_TYPES,
  type CreateBookingRequest,
  type UpdateBookingRequest,
  type ServiceResponse,
  type BookingResponse,
  type InsertService,
  type TherapistSettings,
  type Post,
  type InsertPost,
  type SiteDocument,
  type ReactionType,
  type ReactionCounts,
} from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  getServices(): Promise<ServiceResponse[]>;
  createService(service: InsertService): Promise<ServiceResponse>;
  updateService(id: number, updates: Partial<InsertService>): Promise<ServiceResponse>;
  deleteService(id: number): Promise<void>;

  getSettings(): Promise<TherapistSettings>;
  updateSettings(settings: Partial<TherapistSettings>): Promise<TherapistSettings>;

  getBookings(): Promise<BookingResponse[]>;
  createBooking(booking: CreateBookingRequest): Promise<BookingResponse>;
  updateBooking(id: number, updates: UpdateBookingRequest): Promise<BookingResponse>;
  deleteBooking(id: number): Promise<void>;

  getPosts(includeUnpublished?: boolean): Promise<Post[]>;
  getPost(id: number): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: number, updates: Partial<InsertPost>): Promise<Post>;
  deletePost(id: number): Promise<void>;

  getDocument(key: string): Promise<SiteDocument | undefined>;
  upsertDocument(key: string, content: string): Promise<SiteDocument>;

  getReactions(postId: number): Promise<ReactionCounts>;
  addReaction(postId: number, type: ReactionType): Promise<ReactionCounts>;
}

export class DatabaseStorage implements IStorage {
  async getServices(): Promise<ServiceResponse[]> {
    return await db.select().from(services);
  }

  async createService(service: InsertService): Promise<ServiceResponse> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  async updateService(id: number, updates: Partial<InsertService>): Promise<ServiceResponse> {
    const [updated] = await db.update(services).set(updates).where(eq(services.id, id)).returning();
    return updated;
  }

  async deleteService(id: number): Promise<void> {
    await db.delete(services).where(eq(services.id, id));
  }

  async getSettings(): Promise<TherapistSettings> {
    const [settings] = await db.select().from(therapistSettings);
    return settings;
  }

  async updateSettings(updates: Partial<TherapistSettings>): Promise<TherapistSettings> {
    const [settings] = await db.select().from(therapistSettings);
    const [updated] = await db
      .update(therapistSettings)
      .set(updates)
      .where(eq(therapistSettings.id, settings.id))
      .returning();
    return updated;
  }

  async getBookings(): Promise<BookingResponse[]> {
    return await db.select().from(bookings);
  }

  async createBooking(booking: CreateBookingRequest): Promise<BookingResponse> {
    try {
      const [newBooking] = await db.insert(bookings).values(booking).returning();
      return newBooking;
    } catch (err: any) {
      // PostgreSQL unique_violation error code is '23505'.
      // The partial unique index on date (for non-rejected/cancelled bookings)
      // will raise this when two concurrent requests try to book the same slot.
      if (err?.code === "23505" && err?.constraint === "bookings_date_active_unique") {
        const slotErr = new Error("Slot already taken") as any;
        slotErr.code = "SLOT_TAKEN";
        throw slotErr;
      }
      throw err;
    }
  }

  async updateBooking(id: number, updates: UpdateBookingRequest): Promise<BookingResponse> {
    const [updated] = await db.update(bookings).set(updates).where(eq(bookings.id, id)).returning();
    return updated;
  }

  async deleteBooking(id: number): Promise<void> {
    await db.delete(bookings).where(eq(bookings.id, id));
  }

  async getPosts(includeUnpublished = false): Promise<Post[]> {
    if (includeUnpublished) {
      return await db.select().from(posts);
    }
    return await db.select().from(posts).where(eq(posts.published, true));
  }

  async getPost(id: number): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async updatePost(id: number, updates: Partial<InsertPost>): Promise<Post> {
    const [updated] = await db
      .update(posts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(posts.id, id))
      .returning();
    return updated;
  }

  async deletePost(id: number): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
  }

  async getDocument(key: string): Promise<SiteDocument | undefined> {
    const [doc] = await db.select().from(siteDocuments).where(eq(siteDocuments.key, key));
    return doc;
  }

  async upsertDocument(key: string, content: string): Promise<SiteDocument> {
    const [doc] = await db
      .insert(siteDocuments)
      .values({ key, content, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteDocuments.key,
        set: { content, updatedAt: new Date() },
      })
      .returning();
    return doc;
  }

  async getReactions(postId: number): Promise<ReactionCounts> {
    const rows = await db.select().from(postReactions).where(eq(postReactions.postId, postId));
    const counts = Object.fromEntries(REACTION_TYPES.map(t => [t, 0])) as ReactionCounts;
    for (const row of rows) counts[row.type as ReactionType] = row.count;
    return counts;
  }

  async addReaction(postId: number, type: ReactionType): Promise<ReactionCounts> {
    await db
      .insert(postReactions)
      .values({ postId, type, count: 1 })
      .onConflictDoUpdate({
        target: [postReactions.postId, postReactions.type],
        set: { count: sql`${postReactions.count} + 1` },
      });
    return this.getReactions(postId);
  }
}

export const storage = new DatabaseStorage();
