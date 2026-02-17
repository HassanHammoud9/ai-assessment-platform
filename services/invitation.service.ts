import crypto from "crypto";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/errors";

const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export const createInvitation = async (input: {
  eventId: string;
  email: string;
  expiresInHours: number;
  invitedById: string;
}) => {
  const event = await db.event.findUnique({ where: { id: input.eventId } });
  if (!event) {
    throw new ApiError("Event not found", 404, "NOT_FOUND");
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + input.expiresInHours * 60 * 60 * 1000);

  await db.invitation.create({
    data: {
      eventId: input.eventId,
      email: input.email,
      tokenHash,
      expiresAt,
      invitedById: input.invitedById,
    },
  });

  return { token: rawToken, expiresAt };
};

export const acceptInvitation = async (userId: string, token: string) => {
  const tokenHash = hashToken(token);
  const invitation = await db.invitation.findUnique({
    where: { tokenHash },
    include: { event: true },
  });

  if (!invitation) {
    throw new ApiError("Invitation not found", 404, "NOT_FOUND");
  }

  if (invitation.acceptedAt) {
    throw new ApiError("Invitation already accepted", 409, "INVITE_USED");
  }

  if (invitation.expiresAt < new Date()) {
    throw new ApiError("Invitation expired", 410, "INVITE_EXPIRED");
  }

  await db.$transaction([
    db.invitation.update({
      where: { id: invitation.id },
      data: { acceptedAt: new Date() },
    }),
    db.eventResponse.upsert({
      where: {
        eventId_userId: {
          eventId: invitation.eventId,
          userId,
        },
      },
      create: {
        eventId: invitation.eventId,
        userId,
        status: "UPCOMING",
      },
      update: {
        status: "UPCOMING",
      },
    }),
  ]);

  return { eventId: invitation.eventId, acceptedAt: new Date() };
};
