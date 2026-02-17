import { z } from "zod";
import { ROLES } from "@/lib/roles";

export const roleSchema = z.enum(ROLES);

export const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(80),
  password: z.string().min(8).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

export const updateUserSchema = z
  .object({
    name: z.string().min(2).max(80).optional(),
    email: z.string().email().optional(),
  })
  .strict();

export const adminUpdateRoleSchema = z
  .object({
    role: roleSchema,
  })
  .strict();

export const inventoryStatusSchema = z.enum([
  "IN_STOCK",
  "LOW_STOCK",
  "ORDERED",
  "DISCONTINUED",
]);

export const createInventorySchema = z.object({
  name: z.string().min(1).max(120),
  quantity: z.number().int().min(0),
  category: z.string().min(1).max(60),
  status: inventoryStatusSchema.default("IN_STOCK"),
  description: z.string().max(1000).optional(),
});

export const updateInventorySchema = z
  .object({
    name: z.string().min(1).max(120).optional(),
    quantity: z.number().int().min(0).optional(),
    category: z.string().min(1).max(60).optional(),
    status: inventoryStatusSchema.optional(),
    description: z.string().max(1000).optional(),
  })
  .strict();

export const inventoryQuerySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  status: inventoryStatusSchema.optional(),
});

export const eventResponseStatusSchema = z.enum([
  "UPCOMING",
  "ATTENDING",
  "MAYBE",
  "DECLINED",
]);

export const createEventSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  location: z.string().max(200).optional(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date().optional(),
});

export const updateEventSchema = z
  .object({
    title: z.string().min(1).max(120).optional(),
    description: z.string().max(2000).optional(),
    location: z.string().max(200).optional(),
    startsAt: z.coerce.date().optional(),
    endsAt: z.coerce.date().optional(),
  })
  .strict();

export const eventQuerySchema = z.object({
  q: z.string().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  location: z.string().optional(),
});

export const respondEventSchema = z.object({
  status: z.enum(["ATTENDING", "MAYBE", "DECLINED"]),
});

export const createInvitationSchema = z.object({
  eventId: z.string().cuid(),
  email: z.string().email(),
  expiresInHours: z.number().int().min(1).max(168).default(48),
});

export const acceptInvitationSchema = z.object({
  token: z.string().min(24),
});

export const aiSuggestSchema = z.object({
  module: z.enum(["inventory", "event"]),
  prompt: z.string().min(3).max(2000),
  context: z.record(z.unknown()).optional(),
});
