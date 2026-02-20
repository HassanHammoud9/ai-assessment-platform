import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  listInventory,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
} from "@/services/inventory.service";
import { ApiError } from "@/lib/errors";
import type { SessionUser } from "@/lib/types";

const mockFindMany = vi.fn();
const mockFindUnique = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    inventoryItem: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      create: (...args: unknown[]) => mockCreate(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
      delete: (...args: unknown[]) => mockDelete(...args),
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

const fakeItem = {
  id: "inv-1",
  name: "Widget A",
  quantity: 10,
  category: "Electronics",
  status: "IN_STOCK" as const,
  description: "Main warehouse",
  createdById: memberUser.userId,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("inventory.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listInventory", () => {
    it("returns result of findMany with query filters", async () => {
      const list = [fakeItem];
      mockFindMany.mockResolvedValue(list);

      const result = await listInventory({
        q: "widget",
        category: "Electronics",
        status: "IN_STOCK",
      });

      expect(mockFindMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { name: { contains: "widget", mode: "insensitive" } },
            { category: { contains: "widget", mode: "insensitive" } },
          ],
          category: { equals: "Electronics", mode: "insensitive" },
          status: "IN_STOCK",
        },
        orderBy: { createdAt: "desc" },
      });
      expect(result).toEqual(list);
    });

    it("calls findMany with empty where when no filters", async () => {
      mockFindMany.mockResolvedValue([]);

      await listInventory({});

      expect(mockFindMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: "desc" },
      });
    });
  });

  describe("getInventoryItem", () => {
    it("returns item when found", async () => {
      mockFindUnique.mockResolvedValue(fakeItem);

      const result = await getInventoryItem("inv-1");

      expect(mockFindUnique).toHaveBeenCalledWith({ where: { id: "inv-1" } });
      expect(result).toEqual(fakeItem);
    });

    it("throws ApiError when item not found", async () => {
      mockFindUnique.mockResolvedValue(null);

      await expect(getInventoryItem("nonexistent")).rejects.toThrow(ApiError);
      await expect(getInventoryItem("nonexistent")).rejects.toMatchObject({
        status: 404,
        code: "NOT_FOUND",
        message: "Inventory item not found",
      });
    });
  });

  describe("createInventoryItem", () => {
    it("creates item with all fields and createdById", async () => {
      const created = { ...fakeItem, id: "inv-new" };
      mockCreate.mockResolvedValue(created);

      const result = await createInventoryItem(adminUser, {
        name: "Widget B",
        quantity: 25,
        category: "Electronics",
        status: "LOW_STOCK",
        description: "Back ordered",
      });

      expect(mockCreate).toHaveBeenCalledWith({
        data: {
          name: "Widget B",
          quantity: 25,
          category: "Electronics",
          status: "LOW_STOCK",
          description: "Back ordered",
          createdById: adminUser.userId,
        },
      });
      expect(result).toEqual(created);
    });

    it("uses defaults for optional fields", async () => {
      mockCreate.mockResolvedValue(fakeItem);

      await createInventoryItem(memberUser, {
        name: "Minimal Item",
      });

      expect(mockCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          name: "Minimal Item",
          quantity: 0,
          category: "General",
          status: "IN_STOCK",
          description: null,
          createdById: memberUser.userId,
        }),
      });
    });
  });

  describe("updateInventoryItem", () => {
    it("updates item when user is admin", async () => {
      mockFindUnique.mockResolvedValue(fakeItem);
      const updated = { ...fakeItem, name: "Updated Name", quantity: 5 };
      mockUpdate.mockResolvedValue(updated);

      const result = await updateInventoryItem(adminUser, "inv-1", {
        name: "Updated Name",
        quantity: 5,
      });

      expect(mockUpdate).toHaveBeenCalledWith({
        where: { id: "inv-1" },
        data: { name: "Updated Name", quantity: 5 },
      });
      expect(result).toEqual(updated);
    });

    it("updates item when user is owner", async () => {
      mockFindUnique.mockResolvedValue({
        ...fakeItem,
        createdById: memberUser.userId,
      });
      mockUpdate.mockResolvedValue({ ...fakeItem, status: "ORDERED" });

      await updateInventoryItem(memberUser, "inv-1", { status: "ORDERED" });

      expect(mockUpdate).toHaveBeenCalledWith({
        where: { id: "inv-1" },
        data: { status: "ORDERED" },
      });
    });

    it("throws FORBIDDEN when member updates another user item", async () => {
      mockFindUnique.mockResolvedValue({
        ...fakeItem,
        createdById: otherMember.userId,
      });

      await expect(
        updateInventoryItem(memberUser, "inv-1", { name: "Hacked" }),
      ).rejects.toThrow(ApiError);
      await expect(
        updateInventoryItem(memberUser, "inv-1", { name: "Hacked" }),
      ).rejects.toMatchObject({ status: 403, code: "FORBIDDEN" });
      expect(mockUpdate).not.toHaveBeenCalled();
    });
  });

  describe("deleteInventoryItem", () => {
    it("deletes item after ensuring it exists", async () => {
      mockFindUnique.mockResolvedValue(fakeItem);
      mockDelete.mockResolvedValue(fakeItem);

      const result = await deleteInventoryItem("inv-1");

      expect(mockFindUnique).toHaveBeenCalledWith({ where: { id: "inv-1" } });
      expect(mockDelete).toHaveBeenCalledWith({ where: { id: "inv-1" } });
      expect(result).toEqual(fakeItem);
    });

    it("throws when item not found so delete is not called", async () => {
      mockFindUnique.mockResolvedValue(null);

      await expect(deleteInventoryItem("nonexistent")).rejects.toThrow(ApiError);
      expect(mockDelete).not.toHaveBeenCalled();
    });
  });
});
