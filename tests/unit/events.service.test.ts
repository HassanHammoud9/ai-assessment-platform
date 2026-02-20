import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  respondToEvent,
} from "@/services/events.service";
import { ApiError } from "@/lib/errors";
import type { SessionUser } from "@/lib/types";

const mockFindMany = vi.fn();
const mockFindUnique = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockResponseUpsert = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    event: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      create: (...args: unknown[]) => mockCreate(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
      delete: (...args: unknown[]) => mockDelete(...args),
    },
    eventResponse: {
      upsert: (...args: unknown[]) => mockResponseUpsert(...args),
    },
  },
}));

const adminUser: SessionUser = {
  userId: "user-admin-1",
  email: "admin@test.com",
  role: "ADMIN",
};

const memberUser: SessionUser = {
  userId: "user-member-1",
  email: "member@test.com",
  role: "MEMBER",
};

const otherMember: SessionUser = {
  userId: "user-other",
  email: "other@test.com",
  role: "MEMBER",
};

const fakeEvent = {
  id: "evt-1",
  title: "Test Event",
  description: "Desc",
  location: "Room 1",
  startsAt: new Date("2025-03-01T10:00:00.000Z"),
  endsAt: null as Date | null,
  createdById: memberUser.userId,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("events.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listEvents", () => {
    it("returns result of findMany with query filters", async () => {
      const list = [fakeEvent];
      mockFindMany.mockResolvedValue(list);

      const result = await listEvents({
        q: "planning",
        location: "HQ",
        from: new Date("2025-01-01"),
        to: new Date("2025-12-31"),
      });

      expect(mockFindMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { title: { contains: "planning", mode: "insensitive" } },
            { description: { contains: "planning", mode: "insensitive" } },
          ],
          location: { contains: "HQ", mode: "insensitive" },
          startsAt: {
            gte: new Date("2025-01-01"),
            lte: new Date("2025-12-31"),
          },
        },
        include: { responses: true },
        orderBy: { startsAt: "asc" },
      });
      expect(result).toEqual(list);
    });

    it("calls findMany with empty where when no filters", async () => {
      mockFindMany.mockResolvedValue([]);

      await listEvents({});

      expect(mockFindMany).toHaveBeenCalledWith({
        where: {},
        include: { responses: true },
        orderBy: { startsAt: "asc" },
      });
    });
  });

  describe("getEvent", () => {
    it("returns event when found", async () => {
      mockFindUnique.mockResolvedValue({ ...fakeEvent, responses: [] });

      const result = await getEvent("evt-1");

      expect(mockFindUnique).toHaveBeenCalledWith({
        where: { id: "evt-1" },
        include: { responses: true },
      });
      expect(result).toEqual({ ...fakeEvent, responses: [] });
    });

    it("throws ApiError when event not found", async () => {
      mockFindUnique.mockResolvedValue(null);

      await expect(getEvent("nonexistent")).rejects.toThrow(ApiError);
      await expect(getEvent("nonexistent")).rejects.toMatchObject({
        status: 404,
        code: "NOT_FOUND",
        message: "Event not found",
      });
    });
  });

  describe("createEvent", () => {
    it("creates event with sanitized fields and createdById", async () => {
      const created = { ...fakeEvent, id: "evt-new" };
      mockCreate.mockResolvedValue(created);

      const result = await createEvent(adminUser, {
        title: "New Event",
        description: "Desc",
        location: "Room A",
        startsAt: new Date("2025-04-01T09:00:00.000Z"),
      });

      expect(mockCreate).toHaveBeenCalledWith({
        data: {
          title: "New Event",
          description: "Desc",
          location: "Room A",
          startsAt: new Date("2025-04-01T09:00:00.000Z"),
          endsAt: undefined,
          createdById: adminUser.userId,
        },
      });
      expect(result).toEqual(created);
    });

    it("uses defaults for optional fields", async () => {
      mockCreate.mockResolvedValue(fakeEvent);

      await createEvent(memberUser, {
        title: "Minimal",
      });

      expect(mockCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          title: "Minimal",
          description: null,
          location: null,
          createdById: memberUser.userId,
        }),
      });
      expect(mockCreate.mock.calls[0][0].data.startsAt).toBeInstanceOf(Date);
    });
  });

  describe("updateEvent", () => {
    it("updates event when user is admin", async () => {
      mockFindUnique.mockResolvedValue({ ...fakeEvent, responses: [] });
      const updated = { ...fakeEvent, title: "Updated Title" };
      mockUpdate.mockResolvedValue(updated);

      const result = await updateEvent(adminUser, "evt-1", { title: "Updated Title" });

      expect(mockUpdate).toHaveBeenCalledWith({
        where: { id: "evt-1" },
        data: { title: "Updated Title" },
      });
      expect(result).toEqual(updated);
    });

    it("updates event when user is owner", async () => {
      mockFindUnique.mockResolvedValue({ ...fakeEvent, responses: [], createdById: memberUser.userId });
      mockUpdate.mockResolvedValue({ ...fakeEvent, description: "New desc" });

      await updateEvent(memberUser, "evt-1", { description: "New desc" });

      expect(mockUpdate).toHaveBeenCalledWith({
        where: { id: "evt-1" },
        data: { description: "New desc" },
      });
    });

    it("throws FORBIDDEN when member updates another user event", async () => {
      mockFindUnique.mockResolvedValue({
        ...fakeEvent,
        responses: [],
        createdById: otherMember.userId,
      });

      await expect(
        updateEvent(memberUser, "evt-1", { title: "Hacked" }),
      ).rejects.toThrow(ApiError);
      await expect(
        updateEvent(memberUser, "evt-1", { title: "Hacked" }),
      ).rejects.toMatchObject({ status: 403, code: "FORBIDDEN" });
      expect(mockUpdate).not.toHaveBeenCalled();
    });
  });

  describe("deleteEvent", () => {
    it("deletes event after ensuring it exists", async () => {
      mockFindUnique.mockResolvedValue({ ...fakeEvent, responses: [] });
      mockDelete.mockResolvedValue(fakeEvent);

      const result = await deleteEvent("evt-1");

      expect(mockFindUnique).toHaveBeenCalledWith({
        where: { id: "evt-1" },
        include: { responses: true },
      });
      expect(mockDelete).toHaveBeenCalledWith({ where: { id: "evt-1" } });
      expect(result).toEqual(fakeEvent);
    });

    it("throws when event not found so delete is not called", async () => {
      mockFindUnique.mockResolvedValue(null);

      await expect(deleteEvent("nonexistent")).rejects.toThrow(ApiError);
      expect(mockDelete).not.toHaveBeenCalled();
    });
  });

  describe("respondToEvent", () => {
    it("upserts response for ATTENDING", async () => {
      mockFindUnique.mockResolvedValue({ ...fakeEvent, responses: [] });
      const responseRecord = {
        id: "resp-1",
        eventId: "evt-1",
        userId: memberUser.userId,
        status: "ATTENDING",
        updatedAt: new Date(),
      };
      mockResponseUpsert.mockResolvedValue(responseRecord);

      const result = await respondToEvent(memberUser, "evt-1", "ATTENDING");

      expect(mockFindUnique).toHaveBeenCalledWith({
        where: { id: "evt-1" },
        include: { responses: true },
      });
      expect(mockResponseUpsert).toHaveBeenCalledWith({
        where: { eventId_userId: { eventId: "evt-1", userId: memberUser.userId } },
        create: { eventId: "evt-1", userId: memberUser.userId, status: "ATTENDING" },
        update: { status: "ATTENDING" },
      });
      expect(result).toEqual(responseRecord);
    });

    it("throws when event not found", async () => {
      mockFindUnique.mockResolvedValue(null);

      await expect(respondToEvent(memberUser, "nonexistent", "DECLINED")).rejects.toThrow(
        ApiError,
      );
      expect(mockResponseUpsert).not.toHaveBeenCalled();
    });
  });
});
