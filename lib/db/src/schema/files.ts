import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const filesTable = pgTable("vault_files", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  folder: text("folder").notNull().default("/"),
  mimeType: text("mime_type").notNull().default("text/plain"),
  size: integer("size").notNull().default(0),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertFileSchema = createInsertSchema(filesTable).omit({ id: true, createdAt: true });
export type InsertFile = z.infer<typeof insertFileSchema>;
export type VaultFile = typeof filesTable.$inferSelect;
