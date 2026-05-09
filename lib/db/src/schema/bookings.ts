import {
  pgTable,
  text,
  serial,
  timestamp,
  integer,
  numeric,
  pgEnum,
  date,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const bookingStatusEnum = pgEnum("booking_status", [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
]);

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").notNull(),
  userId: integer("user_id").notNull(),
  status: bookingStatusEnum("status").notNull().default("pending"),
  checkIn: date("check_in"),
  checkOut: date("check_out"),
  guests: integer("guests").notNull().default(1),
  totalPrice: numeric("total_price", { precision: 10, scale: 2 }),
  currency: text("currency").notNull().default("DZD"),
  notes: text("notes"),
  listingName: text("listing_name").notNull(),
  listingType: text("listing_type").notNull(),
  listingImage: text("listing_image"),
  listingCity: text("listing_city").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
