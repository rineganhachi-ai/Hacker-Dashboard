import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const librariesTable = pgTable("libraries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  url: text("url").notNull().default(""),
  language: text("language").notNull(),
  tags: text("tags").notNull().default(""),
  useCase: text("use_case").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertLibrarySchema = createInsertSchema(librariesTable).omit({ id: true, createdAt: true });
export type InsertLibrary = z.infer<typeof insertLibrarySchema>;
export type Library = typeof librariesTable.$inferSelect;
