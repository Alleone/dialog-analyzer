import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { analysisSessionsTable } from "./analysis-sessions";

export const analysisResultsTable = pgTable("analysis_results", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id")
    .notNull()
    .unique()
    .references(() => analysisSessionsTable.id, { onDelete: "cascade" }),
  tensionClass: text("tension_class", {
    enum: ["tense", "neutral", "deescalating"],
  }).notNull(),
  constructivenessScore: integer("constructiveness_score").notNull(),
  triggerPhrases: text("trigger_phrases").array().notNull().default([]),
  deescalatingPhrases: text("deescalating_phrases").array().notNull().default([]),
  recommendations: text("recommendations").array().notNull().default([]),
  rawJson: text("raw_json"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAnalysisResultSchema = createInsertSchema(analysisResultsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertAnalysisResult = z.infer<typeof insertAnalysisResultSchema>;
export type AnalysisResult = typeof analysisResultsTable.$inferSelect;
