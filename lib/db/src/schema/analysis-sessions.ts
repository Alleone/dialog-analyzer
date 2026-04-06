import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const analysisSessionsTable = pgTable("analysis_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  conversationType: text("conversation_type", {
    enum: ["professional_dispute", "corrective_feedback"],
  }).notNull(),
  rawText: text("raw_text"),
  audioPath: text("audio_path"),
  transcriptText: text("transcript_text"),
  analysisStatus: text("analysis_status", {
    enum: ["pending", "processing", "completed", "failed"],
  })
    .notNull()
    .default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAnalysisSessionSchema = createInsertSchema(analysisSessionsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAnalysisSession = z.infer<typeof insertAnalysisSessionSchema>;
export type AnalysisSession = typeof analysisSessionsTable.$inferSelect;
