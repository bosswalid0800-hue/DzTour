import {
  pgTable,
  text,
  serial,
  timestamp,
  integer,
  numeric,
  pgEnum,
  jsonb,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const listingTypeEnum = pgEnum("listing_type", [
  "hotel",
  "restaurant",
  "guide",
  "car_rental",
  "taxi",
  "emergency",
  "attraction",
  "airbnb",
]);

export const listingStatusEnum = pgEnum("listing_status", [
  "active",
  "inactive",
  "pending",
  "rejected",
]);

export const listingsTable = pgTable("listings", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id"),
  ownerId: integer("owner_id").notNull(),
  type: listingTypeEnum("type").notNull(),
  status: listingStatusEnum("status").notNull().default("pending"),
  nameEn: text("name_en").notNull(),
  nameFr: text("name_fr").notNull(),
  nameAr: text("name_ar").notNull(),
  descEn: text("desc_en"),
  descFr: text("desc_fr"),
  descAr: text("desc_ar"),
  addressEn: text("address_en"),
  addressFr: text("address_fr"),
  addressAr: text("address_ar"),
  city: text("city").notNull(),
  wilaya: text("wilaya"),
  lat: numeric("lat", { precision: 10, scale: 7 }),
  lng: numeric("lng", { precision: 10, scale: 7 }),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  pricePerNight: numeric("price_per_night", { precision: 10, scale: 2 }),
  pricePerDay: numeric("price_per_day", { precision: 10, scale: 2 }),
  currency: text("currency").notNull().default("DZD"),
  imageUrl: text("image_url"),
  images: jsonb("images").$type<string[]>().default([]),
  amenities: jsonb("amenities").$type<string[]>().default([]),
  rating: numeric("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(false),
  capacity: integer("capacity"),
  openHours: text("open_hours"),
  tags: jsonb("tags").$type<string[]>().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertListingSchema = createInsertSchema(listingsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertListing = z.infer<typeof insertListingSchema>;
export type Listing = typeof listingsTable.$inferSelect;
