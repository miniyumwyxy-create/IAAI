import { eq, desc, and, like, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  creators, InsertCreator, Creator,
  works, InsertWork, Work,
  leads, InsertLead, Lead,
  creatorApplications, InsertCreatorApplication, CreatorApplication,
  builders, InsertBuilder, Builder,
  siteSettings, InsertSiteSetting, SiteSetting
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ User Functions ============
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ Works Functions ============
export async function getWorks(options?: { 
  limit?: number; 
  offset?: number; 
  type?: string;
  featured?: boolean;
  search?: string;
}) {
  const db = await getDb();
  if (!db) return [];

  let conditions = [eq(works.status, "published")];
  
  if (options?.type) {
    conditions.push(eq(works.type, options.type as any));
  }
  
  if (options?.featured) {
    conditions.push(eq(works.featured, 1));
  }

  const result = await db.select()
    .from(works)
    .where(and(...conditions))
    .orderBy(desc(works.createdAt))
    .limit(options?.limit || 50)
    .offset(options?.offset || 0);
  
  return result;
}

export async function getWorkById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(works).where(eq(works.id, id)).limit(1);
  return result[0] || null;
}

export async function createWork(work: InsertWork) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(works).values(work);
  return result;
}

export async function getFeaturedWorks(limit: number = 12) {
  const db = await getDb();
  if (!db) return [];

  const result = await db.select()
    .from(works)
    .where(and(eq(works.status, "published"), eq(works.featured, 1)))
    .orderBy(desc(works.createdAt))
    .limit(limit);
  
  return result;
}

// ============ Creators Functions ============
export async function getCreators(options?: { 
  limit?: number; 
  offset?: number;
  featured?: boolean;
  level?: string;
}) {
  const db = await getDb();
  if (!db) return [];

  let conditions = [eq(creators.status, "active")];
  
  if (options?.featured) {
    conditions.push(eq(creators.featured, 1));
  }
  
  if (options?.level) {
    conditions.push(eq(creators.level, options.level as any));
  }

  const result = await db.select()
    .from(creators)
    .where(and(...conditions))
    .orderBy(desc(creators.createdAt))
    .limit(options?.limit || 50)
    .offset(options?.offset || 0);
  
  return result;
}

export async function getCreatorById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(creators).where(eq(creators.id, id)).limit(1);
  return result[0] || null;
}

export async function createCreator(creator: InsertCreator) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(creators).values(creator);
  return result;
}

// ============ Leads Functions ============
export async function createLead(lead: InsertLead) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(leads).values(lead);
  return result;
}

export async function getLeads(options?: { limit?: number; offset?: number; status?: string }) {
  const db = await getDb();
  if (!db) return [];

  let conditions = [];
  if (options?.status) {
    conditions.push(eq(leads.status, options.status as any));
  }

  const result = await db.select()
    .from(leads)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(leads.createdAt))
    .limit(options?.limit || 50)
    .offset(options?.offset || 0);
  
  return result;
}

// ============ Creator Applications Functions ============
export async function createCreatorApplication(application: InsertCreatorApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(creatorApplications).values(application);
  return result;
}

export async function getCreatorApplications(options?: { limit?: number; offset?: number; status?: string }) {
  const db = await getDb();
  if (!db) return [];

  let conditions = [];
  if (options?.status) {
    conditions.push(eq(creatorApplications.status, options.status as any));
  }

  const result = await db.select()
    .from(creatorApplications)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(creatorApplications.createdAt))
    .limit(options?.limit || 50)
    .offset(options?.offset || 0);
  
  return result;
}

// ============ Builders Functions ============
export async function getBuilders() {
  const db = await getDb();
  if (!db) return [];

  const result = await db.select()
    .from(builders)
    .orderBy(builders.joinDate);
  
  return result;
}

export async function createBuilder(builder: InsertBuilder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(builders).values(builder);
  return result;
}

// ============ Site Settings Functions ============
export async function getSiteSettings() {
  const db = await getDb();
  if (!db) return [];

  const result = await db.select().from(siteSettings);
  return result;
}

export async function getSiteSetting(key: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select()
    .from(siteSettings)
    .where(eq(siteSettings.key, key))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function upsertSiteSetting(key: string, value: string, type: 'text' | 'image' | 'json' | 'boolean' = 'text', description?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getSiteSetting(key);
  
  if (existing) {
    await db.update(siteSettings)
      .set({ value, type, description })
      .where(eq(siteSettings.key, key));
  } else {
    await db.insert(siteSettings).values({ key, value, type, description });
  }
  
  return { success: true };
}

export async function deleteSiteSetting(key: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(siteSettings).where(eq(siteSettings.key, key));
  return { success: true };
}


// ============ Update Functions ============
export async function updateWork(id: number, work: Partial<InsertWork>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.update(works).set(work).where(eq(works.id, id));
  return result;
}

export async function deleteWork(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.delete(works).where(eq(works.id, id));
  return result;
}

export async function updateCreator(id: number, creator: Partial<InsertCreator>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.update(creators).set(creator).where(eq(creators.id, id));
  return result;
}

export async function updateLeadStatus(id: number, status: 'new' | 'contacted' | 'in_progress' | 'completed' | 'cancelled') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.update(leads).set({ status }).where(eq(leads.id, id));
  return { success: true };
}

export async function updateApplicationStatus(id: number, status: 'pending' | 'approved' | 'rejected') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.update(creatorApplications).set({ status }).where(eq(creatorApplications.id, id));
  return { success: true };
}
