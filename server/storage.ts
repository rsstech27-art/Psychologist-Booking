import { db } from "./db";
import {
  services, bookings, therapistSettings,
  type CreateBookingRequest,
  type UpdateBookingRequest,
  type ServiceResponse,
  type BookingResponse,
  type InsertService,
  type TherapistSettings,
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getServices(): Promise<ServiceResponse[]>;
  createService(service: InsertService): Promise<ServiceResponse>;
  
  getSettings(): Promise<TherapistSettings>;
  updateSettings(settings: Partial<TherapistSettings>): Promise<TherapistSettings>;

  getBookings(): Promise<BookingResponse[]>;
  createBooking(booking: CreateBookingRequest): Promise<BookingResponse>;
  updateBooking(id: number, updates: UpdateBookingRequest): Promise<BookingResponse>;
}

export class DatabaseStorage implements IStorage {
  async getServices(): Promise<ServiceResponse[]> {
    return await db.select().from(services);
  }

  async createService(service: InsertService): Promise<ServiceResponse> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  async getSettings(): Promise<TherapistSettings> {
    const [settings] = await db.select().from(therapistSettings);
    return settings;
  }

  async updateSettings(updates: Partial<TherapistSettings>): Promise<TherapistSettings> {
    const [settings] = await db.select().from(therapistSettings);
    const [updated] = await db.update(therapistSettings)
      .set(updates)
      .where(eq(therapistSettings.id, settings.id))
      .returning();
    return updated;
  }

  async getBookings(): Promise<BookingResponse[]> {
    return await db.select().from(bookings);
  }

  async createBooking(booking: CreateBookingRequest): Promise<BookingResponse> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async updateBooking(id: number, updates: UpdateBookingRequest): Promise<BookingResponse> {
    const [updatedBooking] = await db.update(bookings)
      .set(updates)
      .where(eq(bookings.id, id))
      .returning();
    return updatedBooking;
  }
}

export const storage = new DatabaseStorage();
