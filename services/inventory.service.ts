import type { SessionUser } from "@/lib/types";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/errors";
import { sanitizeText } from "@/lib/sanitize";
import { requireOwnershipOrAdmin } from "@/lib/guards";

type InventoryInput = {
  name?: string;
  quantity?: number;
  category?: string;
  status?: "IN_STOCK" | "LOW_STOCK" | "ORDERED" | "DISCONTINUED";
  description?: string;
};

export const listInventory = (query: {
  q?: string;
  category?: string;
  status?: "IN_STOCK" | "LOW_STOCK" | "ORDERED" | "DISCONTINUED";
}) =>
  db.inventoryItem.findMany({
    where: {
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: "insensitive" } },
              { category: { contains: query.q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(query.category ? { category: { equals: query.category, mode: "insensitive" } } : {}),
      ...(query.status ? { status: query.status } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

export const getInventoryItem = async (id: string) => {
  const item = await db.inventoryItem.findUnique({ where: { id } });
  if (!item) {
    throw new ApiError("Inventory item not found", 404, "NOT_FOUND");
  }
  return item;
};

export const createInventoryItem = (user: SessionUser, input: InventoryInput) =>
  db.inventoryItem.create({
    data: {
      name: input.name ?? "",
      quantity: input.quantity ?? 0,
      category: input.category ?? "General",
      status: input.status ?? "IN_STOCK",
      description: sanitizeText(input.description),
      createdById: user.userId,
    },
  });

export const updateInventoryItem = async (
  user: SessionUser,
  id: string,
  input: InventoryInput,
) => {
  const item = await getInventoryItem(id);
  requireOwnershipOrAdmin(user.userId, item.createdById, user.role);

  return db.inventoryItem.update({
    where: { id },
    data: {
      ...(input.name ? { name: input.name } : {}),
      ...(typeof input.quantity === "number" ? { quantity: input.quantity } : {}),
      ...(input.category ? { category: input.category } : {}),
      ...(input.status ? { status: input.status } : {}),
      ...(typeof input.description !== "undefined"
        ? { description: sanitizeText(input.description) }
        : {}),
    },
  });
};

export const deleteInventoryItem = async (id: string) => {
  await getInventoryItem(id);
  return db.inventoryItem.delete({ where: { id } });
};
