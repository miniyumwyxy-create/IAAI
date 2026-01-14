import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { 
  getWorks, getWorkById, getFeaturedWorks, createWork, updateWork, deleteWork,
  getCreators, getCreatorById, createCreator, updateCreator,
  createLead, getLeads, updateLeadStatus,
  createCreatorApplication, getCreatorApplications, updateApplicationStatus,
  getBuilders, createBuilder,
  getSiteSettings, getSiteSetting, upsertSiteSetting, deleteSiteSetting
} from "./db";
import { notifyOwner } from "./_core/notification";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Works API
  works: router({
    list: publicProcedure
      .input(z.object({
        limit: z.number().optional(),
        offset: z.number().optional(),
        type: z.string().optional(),
        featured: z.boolean().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await getWorks(input);
      }),
    
    featured: publicProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return await getFeaturedWorks(input?.limit || 12);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getWorkById(input.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        titleEn: z.string().optional(),
        description: z.string().optional(),
        descriptionEn: z.string().optional(),
        coverImage: z.string(),
        videoUrl: z.string().optional(),
        type: z.enum(["video", "animation", "short_film", "commercial", "social_media", "web3", "other"]),
        duration: z.string().optional(),
        priceRange: z.string().optional(),
        deliveryTime: z.string().optional(),
        tags: z.array(z.string()).optional(),
        platforms: z.array(z.string()).optional(),
        style: z.string().optional(),
        region: z.string().optional(),
        creatorId: z.number().optional(),
        featured: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await createWork(input);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        titleEn: z.string().optional(),
        description: z.string().optional(),
        descriptionEn: z.string().optional(),
        coverImage: z.string().optional(),
        videoUrl: z.string().optional(),
        type: z.enum(["video", "animation", "short_film", "commercial", "social_media", "web3", "other"]).optional(),
        duration: z.string().optional(),
        priceRange: z.string().optional(),
        deliveryTime: z.string().optional(),
        tags: z.array(z.string()).optional(),
        platforms: z.array(z.string()).optional(),
        style: z.string().optional(),
        region: z.string().optional(),
        creatorId: z.number().optional(),
        featured: z.number().optional(),
        status: z.enum(["draft", "published"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await updateWork(id, data);
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await deleteWork(input.id);
      }),
  }),

  // Creators API
  creators: router({
    list: publicProcedure
      .input(z.object({
        limit: z.number().optional(),
        offset: z.number().optional(),
        featured: z.boolean().optional(),
        level: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await getCreators(input);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getCreatorById(input.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        nameEn: z.string().optional(),
        avatar: z.string().optional(),
        title: z.string().optional(),
        titleEn: z.string().optional(),
        bio: z.string().optional(),
        bioEn: z.string().optional(),
        level: z.enum(["creator", "professional", "expert", "professor"]).optional(),
        skills: z.array(z.string()).optional(),
        location: z.string().optional(),
        portfolio: z.string().optional(),
        socialLinks: z.array(z.object({ platform: z.string(), url: z.string() })).optional(),
        featured: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await createCreator(input);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        nameEn: z.string().optional(),
        avatar: z.string().optional(),
        title: z.string().optional(),
        titleEn: z.string().optional(),
        bio: z.string().optional(),
        bioEn: z.string().optional(),
        level: z.enum(["creator", "professional", "expert", "professor"]).optional(),
        skills: z.array(z.string()).optional(),
        location: z.string().optional(),
        portfolio: z.string().optional(),
        featured: z.number().optional(),
        status: z.enum(["active", "inactive", "pending"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await updateCreator(id, data);
      }),
  }),

  // Leads API (Client inquiries)
  leads: router({
    submit: publicProcedure
      .input(z.object({
        companyName: z.string().optional(),
        contactName: z.string(),
        email: z.string().email(),
        phone: z.string().optional(),
        whatsapp: z.string().optional(),
        projectType: z.string().optional(),
        budget: z.string().optional(),
        timeline: z.string().optional(),
        description: z.string().optional(),
        referenceLinks: z.string().optional(),
        source: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await createLead(input);
        // Notify owner about new lead
        await notifyOwner({
          title: "新客户咨询",
          content: `客户: ${input.contactName}\n邮箱: ${input.email}\n项目类型: ${input.projectType || '未指定'}\n预算: ${input.budget || '未指定'}\n描述: ${input.description || '无'}`,
        });
        return { success: true };
      }),
    
    list: protectedProcedure
      .input(z.object({
        limit: z.number().optional(),
        offset: z.number().optional(),
        status: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await getLeads(input);
      }),
    
    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['new', 'contacted', 'in_progress', 'completed', 'cancelled']),
      }))
      .mutation(async ({ input }) => {
        return await updateLeadStatus(input.id, input.status);
      }),
  }),

  // Creator Applications API
  applications: router({
    submit: publicProcedure
      .input(z.object({
        name: z.string(),
        email: z.string().email(),
        phone: z.string().optional(),
        location: z.string().optional(),
        skills: z.array(z.string()).optional(),
        experience: z.string().optional(),
        portfolio: z.string().optional(),
        socialLinks: z.string().optional(),
        annualEarnings: z.string().optional(),
        motivation: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await createCreatorApplication(input);
        // Notify owner about new application
        await notifyOwner({
          title: "新创作者申请入驻",
          content: `姓名: ${input.name}\n邮箱: ${input.email}\n技能: ${input.skills?.join(', ') || '未指定'}\n年收入: ${input.annualEarnings || '未指定'}\n作品集: ${input.portfolio || '无'}`,
        });
        return { success: true };
      }),
    
    list: protectedProcedure
      .input(z.object({
        limit: z.number().optional(),
        offset: z.number().optional(),
        status: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await getCreatorApplications(input);
      }),
    
    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'approved', 'rejected']),
      }))
      .mutation(async ({ input }) => {
        return await updateApplicationStatus(input.id, input.status);
      }),
  }),

  // Builders API
  builders: router({
    list: publicProcedure.query(async () => {
      return await getBuilders();
    }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        nameEn: z.string().optional(),
        title: z.string().optional(),
        titleEn: z.string().optional(),
        quote: z.string().optional(),
        quoteEn: z.string().optional(),
        avatar: z.string().optional(),
        joinDate: z.date(),
        order: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await createBuilder(input);
      }),
  }),

  // Site Settings API
  settings: router({
    list: publicProcedure.query(async () => {
      return await getSiteSettings();
    }),
    
    get: publicProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        return await getSiteSetting(input.key);
      }),
    
    upsert: protectedProcedure
      .input(z.object({
        key: z.string(),
        value: z.string(),
        type: z.enum(['text', 'image', 'json', 'boolean']).optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await upsertSiteSetting(input.key, input.value, input.type || 'text', input.description);
      }),
    
    delete: protectedProcedure
      .input(z.object({ key: z.string() }))
      .mutation(async ({ input }) => {
        return await deleteSiteSetting(input.key);
      }),
  }),
});

export type AppRouter = typeof appRouter;
