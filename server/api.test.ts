import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock database functions
vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(null),
  createLead: vi.fn().mockResolvedValue({ id: 1 }),
  createCreatorApplication: vi.fn().mockResolvedValue({ id: 1 }),
  getWorks: vi.fn().mockResolvedValue([]),
  getCreators: vi.fn().mockResolvedValue([]),
  getWorkById: vi.fn().mockResolvedValue(null),
  getCreatorById: vi.fn().mockResolvedValue(null),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
}));

// Mock notification
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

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

describe("leads.submit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should submit a lead with valid data", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.leads.submit({
      companyName: "Test Company",
      contactName: "John Doe",
      email: "john@test.com",
      phone: "+1234567890",
      whatsapp: "+1234567890",
      projectType: "video",
      budget: "10k-50k",
      timeline: "1month",
      description: "Test project description",
      referenceLinks: "https://example.com",
      source: "website",
    });

    expect(result).toHaveProperty("success", true);
  });

  it("should submit a lead with minimal required data", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.leads.submit({
      contactName: "Jane Doe",
      email: "jane@test.com",
    });

    expect(result).toHaveProperty("success", true);
  });
});

describe("applications.submit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should submit an application with valid data", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.applications.submit({
      name: "Creator Name",
      email: "creator@test.com",
      phone: "+1234567890",
      location: "Los Angeles, USA",
      skills: ["aiVideo", "aiAnimation"],
      experience: "5 years of AI video production",
      portfolio: "https://portfolio.com",
      socialLinks: "https://twitter.com/creator",
      annualEarnings: "10k-50k",
      motivation: "I want to join IAAI because...",
    });

    expect(result).toHaveProperty("success", true);
  });

  it("should submit an application with minimal required data", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.applications.submit({
      name: "Creator",
      email: "creator@test.com",
    });

    expect(result).toHaveProperty("success", true);
  });
});

describe("works.list", () => {
  it("should return an array of works", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.works.list({});

    expect(Array.isArray(result)).toBe(true);
  });

  it("should accept filter parameters", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.works.list({
      type: "video",
      limit: 10,
    });

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("creators.list", () => {
  it("should return an array of creators", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.creators.list({});

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("auth.me", () => {
  it("should return null for unauthenticated user", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).toBeNull();
  });

  it("should return user for authenticated user", async () => {
    const ctx: TrpcContext = {
      user: {
        id: 1,
        openId: "test-user",
        email: "test@example.com",
        name: "Test User",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      },
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: vi.fn(),
      } as unknown as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).not.toBeNull();
    expect(result?.email).toBe("test@example.com");
  });
});
