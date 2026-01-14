import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Creators table - 创作者信息
 */
export const creators = mysqlTable("creators", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }),
  avatar: text("avatar"),
  title: varchar("title", { length: 255 }),
  titleEn: varchar("titleEn", { length: 255 }),
  bio: text("bio"),
  bioEn: text("bioEn"),
  level: mysqlEnum("level", ["creator", "professional", "expert", "professor"]).default("creator").notNull(),
  skills: json("skills").$type<string[]>(),
  location: varchar("location", { length: 255 }),
  portfolio: text("portfolio"),
  socialLinks: json("socialLinks").$type<{ platform: string; url: string }[]>(),
  rating: decimal("rating", { precision: 3, scale: 2 }),
  projectCount: int("projectCount").default(0),
  featured: int("featured").default(0),
  status: mysqlEnum("status", ["active", "inactive", "pending"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Creator = typeof creators.$inferSelect;
export type InsertCreator = typeof creators.$inferInsert;

/**
 * Works table - 作品信息
 */
export const works = mysqlTable("works", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  titleEn: varchar("titleEn", { length: 255 }),
  description: text("description"),
  descriptionEn: text("descriptionEn"),
  coverImage: text("coverImage").notNull(),
  videoUrl: text("videoUrl"),
  type: mysqlEnum("type", ["video", "animation", "short_film", "commercial", "social_media", "web3", "other"]).default("video").notNull(),
  duration: varchar("duration", { length: 50 }),
  priceRange: varchar("priceRange", { length: 100 }),
  deliveryTime: varchar("deliveryTime", { length: 100 }),
  tags: json("tags").$type<string[]>(),
  platforms: json("platforms").$type<string[]>(),
  style: varchar("style", { length: 100 }),
  region: varchar("region", { length: 100 }),
  rating: decimal("rating", { precision: 3, scale: 2 }),
  views: int("views").default(0),
  likes: int("likes").default(0),
  creatorId: int("creatorId"),
  featured: int("featured").default(0),
  status: mysqlEnum("status", ["published", "draft", "archived"]).default("published").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Work = typeof works.$inferSelect;
export type InsertWork = typeof works.$inferInsert;

/**
 * Leads table - 客户线索/需求
 */
export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  companyName: varchar("companyName", { length: 255 }),
  contactName: varchar("contactName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  whatsapp: varchar("whatsapp", { length: 50 }),
  projectType: varchar("projectType", { length: 100 }),
  budget: varchar("budget", { length: 100 }),
  timeline: varchar("timeline", { length: 100 }),
  description: text("description"),
  referenceLinks: text("referenceLinks"),
  source: varchar("source", { length: 100 }),
  status: mysqlEnum("status", ["new", "contacted", "in_progress", "completed", "cancelled"]).default("new").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

/**
 * Creator Applications table - 创作者入驻申请
 */
export const creatorApplications = mysqlTable("creatorApplications", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  location: varchar("location", { length: 255 }),
  skills: json("skills").$type<string[]>(),
  experience: text("experience"),
  portfolio: text("portfolio"),
  socialLinks: text("socialLinks"),
  annualEarnings: varchar("annualEarnings", { length: 100 }),
  motivation: text("motivation"),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  reviewNotes: text("reviewNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CreatorApplication = typeof creatorApplications.$inferSelect;
export type InsertCreatorApplication = typeof creatorApplications.$inferInsert;

/**
 * Builders table - 共建者信息
 */
export const builders = mysqlTable("builders", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }),
  title: varchar("title", { length: 255 }),
  titleEn: varchar("titleEn", { length: 255 }),
  quote: text("quote"),
  quoteEn: text("quoteEn"),
  avatar: text("avatar"),
  joinDate: timestamp("joinDate").notNull(),
  order: int("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Builder = typeof builders.$inferSelect;
export type InsertBuilder = typeof builders.$inferInsert;

/**
 * Site Settings table - 网站设置
 */
export const siteSettings = mysqlTable("siteSettings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  type: mysqlEnum("type", ["text", "image", "json", "boolean"]).default("text").notNull(),
  description: varchar("description", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SiteSetting = typeof siteSettings.$inferSelect;
export type InsertSiteSetting = typeof siteSettings.$inferInsert;
