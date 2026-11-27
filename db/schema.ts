
import { integer, jsonb, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  credits: integer("credits").default(3),
  maxCredits: integer("max_credits").default(3).notNull(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  projectId: varchar("project_id", { length: 255 }).notNull().unique(),
  projectName: varchar("project_name", { length: 255 }).notNull(),
  userEmail: varchar("user_email", { length: 255 }).notNull(),
  aiCredits: integer("ai_credits").default(3).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const WhiteBoardData = pgTable("whiteboardData", {
   id: serial("id").primaryKey(),
   projectId: varchar("project_id").notNull().unique().references(() => projects.projectId),
   elements:jsonb("elements"),
   appState:jsonb("app_state"),
   files:jsonb("files"),
   previewImage:text("preview_image"),
   updatedAt: timestamp("updated_at").defaultNow().notNull(),

   
})

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
