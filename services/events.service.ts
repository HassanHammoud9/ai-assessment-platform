import type { SessionUser } from "@/lib/types";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/errors";
import { sanitizeText } from "@/lib/sanitize";
import { requireOwnershipOrAdmin } from "@/lib/guards";

type EventInput = {
  title?: string;
  description?: string;
  location?: string;
  startsAt?: Date;
  endsAt?: Date;
};

export const listEvents = (query: {
  q?: string;
  from?: Date;
  to?: Date;
  location?: string;
}) =>
  db.event.findMany({
    where: {
      ...(query.q
        ? {
            OR: [
              { title: { contains: query.q, mode: "insensitive" } },
              { description: { contains: query.q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(query.location
        ? { location: { contains: query.location, mode: "insensitive" } }
        : {}),
      ...(query.from || query.to
        ? {
            startsAt: {
              ...(query.from ? { gte: query.from } : {}),
              ...(query.to ? { lte: query.to } : {}),
            },
          }
        : {}),
    },
    include: { responses: true },
    orderBy: { startsAt: "asc" },
  });

export const getEvent = async (id: string) => {
  const event = await db.event.findUnique({ where: { id }, include: { responses: true } });
  if (!event) {
    throw new ApiError("Event not found", 404, "NOT_FOUND");
  }
  return event;
};

export const createEvent = (user: SessionUser, input: EventInput) =>
  db.event.create({
    data: {
      title: input.title ?? "",
      description: sanitizeText(input.description),
      location: sanitizeText(input.location),
      startsAt: input.startsAt ?? new Date(),
      endsAt: input.endsAt,
      createdById: user.userId,
    },
  });

export const updateEvent = async (user: SessionUser, id: string, input: EventInput) => {
  const event = await getEvent(id);
  requireOwnershipOrAdmin(user.userId, event.createdById, user.role);

  return db.event.update({
    where: { id },
    data: {
      ...(input.title ? { title: input.title } : {}),
      ...(typeof input.description !== "undefined"
        ? { description: sanitizeText(input.description) }
        : {}),
      ...(typeof input.location !== "undefined"
        ? { location: sanitizeText(input.location) }
        : {}),
      ...(input.startsAt ? { startsAt: input.startsAt } : {}),
      ...(typeof input.endsAt !== "undefined" ? { endsAt: input.endsAt } : {}),
    },
  });
};

export const deleteEvent = async (id: string) => {
  await getEvent(id);
  return db.event.delete({ where: { id } });
};

export const respondToEvent = async (
  user: SessionUser,
  eventId: string,
  status: "ATTENDING" | "MAYBE" | "DECLINED",
) => {
  await getEvent(eventId);
  return db.eventResponse.upsert({
    where: { eventId_userId: { eventId, userId: user.userId } },
    create: { eventId, userId: user.userId, status },
    update: { status },
  });
};
