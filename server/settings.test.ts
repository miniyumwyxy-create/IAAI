import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock database functions
vi.mock("./db", () => ({
  getSiteSettings: vi.fn().mockResolvedValue([
    { id: 1, key: "site_title", value: "IAAI", type: "text", description: "网站标题" },
    { id: 2, key: "logo_url", value: "/logo.png", type: "image", description: "Logo URL" },
  ]),
  getSiteSetting: vi.fn().mockImplementation((key: string) => {
    if (key === "site_title") {
      return Promise.resolve({ id: 1, key: "site_title", value: "IAAI", type: "text" });
    }
    return Promise.resolve(null);
  }),
  upsertSiteSetting: vi.fn().mockResolvedValue({ success: true }),
  deleteSiteSetting: vi.fn().mockResolvedValue({ success: true }),
  // Other mocked functions
  getWorks: vi.fn().mockResolvedValue([]),
  getWorkById: vi.fn().mockResolvedValue(null),
  getFeaturedWorks: vi.fn().mockResolvedValue([]),
  createWork: vi.fn().mockResolvedValue({ insertId: 1 }),
  updateWork: vi.fn().mockResolvedValue({ success: true }),
  deleteWork: vi.fn().mockResolvedValue({ success: true }),
  getCreators: vi.fn().mockResolvedValue([]),
  getCreatorById: vi.fn().mockResolvedValue(null),
  createCreator: vi.fn().mockResolvedValue({ insertId: 1 }),
  updateCreator: vi.fn().mockResolvedValue({ success: true }),
  createLead: vi.fn().mockResolvedValue({ insertId: 1 }),
  getLeads: vi.fn().mockResolvedValue([]),
  updateLeadStatus: vi.fn().mockResolvedValue({ success: true }),
  createCreatorApplication: vi.fn().mockResolvedValue({ insertId: 1 }),
  getCreatorApplications: vi.fn().mockResolvedValue([]),
  updateApplicationStatus: vi.fn().mockResolvedValue({ success: true }),
  getBuilders: vi.fn().mockResolvedValue([]),
  createBuilder: vi.fn().mockResolvedValue({ insertId: 1 }),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("settings API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("settings.list", () => {
    it("returns all site settings (public access)", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.settings.list();

      expect(result).toHaveLength(2);
      expect(result[0].key).toBe("site_title");
      expect(result[1].key).toBe("logo_url");
    });
  });

  describe("settings.get", () => {
    it("returns a specific setting by key (public access)", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.settings.get({ key: "site_title" });

      expect(result).not.toBeNull();
      expect(result?.key).toBe("site_title");
      expect(result?.value).toBe("IAAI");
    });

    it("returns null for non-existent key", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.settings.get({ key: "non_existent" });

      expect(result).toBeNull();
    });
  });

  describe("settings.upsert", () => {
    it("creates or updates a setting (requires auth)", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.settings.upsert({
        key: "site_title",
        value: "New Title",
        type: "text",
        description: "Updated title",
      });

      expect(result).toEqual({ success: true });
    });

    it("fails without authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.settings.upsert({
          key: "site_title",
          value: "New Title",
        })
      ).rejects.toThrow();
    });
  });

  describe("settings.delete", () => {
    it("deletes a setting (requires auth)", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.settings.delete({ key: "site_title" });

      expect(result).toEqual({ success: true });
    });

    it("fails without authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.settings.delete({ key: "site_title" })
      ).rejects.toThrow();
    });
  });
});

describe("works API - update and delete", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("works.update", () => {
    it("updates a work (requires auth)", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.works.update({
        id: 1,
        title: "Updated Title",
        coverImage: "https://example.com/image.jpg",
      });

      expect(result).toEqual({ success: true });
    });

    it("fails without authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.works.update({
          id: 1,
          title: "Updated Title",
          coverImage: "https://example.com/image.jpg",
        })
      ).rejects.toThrow();
    });
  });

  describe("works.delete", () => {
    it("deletes a work (requires auth)", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.works.delete({ id: 1 });

      expect(result).toEqual({ success: true });
    });

    it("fails without authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.works.delete({ id: 1 })
      ).rejects.toThrow();
    });
  });
});
