import { describe, it, expect } from "vitest";
import {
  createEventSchema,
  updateEventSchema,
  eventQuerySchema,
  respondEventSchema,
  createInventorySchema,
  updateInventorySchema,
  inventoryQuerySchema,
  inventoryStatusSchema,
  eventResponseStatusSchema,
} from "@/lib/validation";

describe("event validation", () => {
  describe("createEventSchema", () => {
    it("accepts valid new event payload", () => {
      const input = {
        title: "Q1 Planning",
        description: "Quarterly review",
        location: "Room A",
        startsAt: "2025-03-01T10:00:00.000Z",
      };
      const result = createEventSchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe("Q1 Planning");
        expect(result.data.description).toBe("Quarterly review");
        expect(result.data.location).toBe("Room A");
        expect(result.data.startsAt).toEqual(new Date("2025-03-01T10:00:00.000Z"));
        expect(result.data.endsAt).toBeUndefined();
      }
    });

    it("accepts event with optional endsAt", () => {
      const input = {
        title: "All-day Workshop",
        startsAt: "2025-03-01T09:00:00.000Z",
        endsAt: "2025-03-01T17:00:00.000Z",
      };
      const result = createEventSchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.endsAt).toEqual(new Date("2025-03-01T17:00:00.000Z"));
      }
    });

    it("rejects empty title", () => {
      const input = {
        title: "",
        startsAt: "2025-03-01T10:00:00.000Z",
      };
      const result = createEventSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects title over 120 chars", () => {
      const input = {
        title: "a".repeat(121),
        startsAt: "2025-03-01T10:00:00.000Z",
      };
      const result = createEventSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects invalid date for startsAt", () => {
      const input = {
        title: "Valid Title",
        startsAt: "not-a-date",
      };
      const result = createEventSchema.safeParse(input);
      expect(result.success).toBe(false);
    });
  });

  describe("updateEventSchema", () => {
    it("accepts partial update with only title", () => {
      const input = { title: "Updated Title" };
      const result = updateEventSchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.title).toBe("Updated Title");
    });

    it("accepts strict object and rejects unknown keys", () => {
      const input = { title: "Ok", unknownKey: "no" };
      const result = updateEventSchema.safeParse(input);
      expect(result.success).toBe(false);
    });
  });

  describe("eventQuerySchema", () => {
    it("accepts empty query", () => {
      const result = eventQuerySchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it("accepts q, from, to, location", () => {
      const input = {
        q: "planning",
        from: "2025-01-01",
        to: "2025-12-31",
        location: "HQ",
      };
      const result = eventQuerySchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.q).toBe("planning");
        expect(result.data.location).toBe("HQ");
      }
    });
  });

  describe("respondEventSchema", () => {
    it("accepts ATTENDING, MAYBE, DECLINED", () => {
      expect(respondEventSchema.safeParse({ status: "ATTENDING" }).success).toBe(true);
      expect(respondEventSchema.safeParse({ status: "MAYBE" }).success).toBe(true);
      expect(respondEventSchema.safeParse({ status: "DECLINED" }).success).toBe(true);
    });

    it("rejects UPCOMING as response status", () => {
      expect(respondEventSchema.safeParse({ status: "UPCOMING" }).success).toBe(false);
    });
  });

  describe("eventResponseStatusSchema", () => {
    it("accepts all allowed statuses", () => {
      ["UPCOMING", "ATTENDING", "MAYBE", "DECLINED"].forEach((status) => {
        expect(eventResponseStatusSchema.safeParse(status).success).toBe(true);
      });
    });
  });
});

describe("inventory validation", () => {
  describe("createInventorySchema", () => {
    it("accepts valid new inventory item", () => {
      const input = {
        name: "Widget A",
        quantity: 10,
        category: "Electronics",
        status: "IN_STOCK",
        description: "Main warehouse",
      };
      const result = createInventorySchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe("Widget A");
        expect(result.data.quantity).toBe(10);
        expect(result.data.category).toBe("Electronics");
        expect(result.data.status).toBe("IN_STOCK");
        expect(result.data.description).toBe("Main warehouse");
      }
    });

    it("defaults status to IN_STOCK when omitted", () => {
      const input = {
        name: "Widget B",
        quantity: 0,
        category: "General",
      };
      const result = createInventorySchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.status).toBe("IN_STOCK");
    });

    it("rejects empty name", () => {
      const input = {
        name: "",
        quantity: 5,
        category: "Cat",
      };
      const result = createInventorySchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects negative quantity", () => {
      const input = {
        name: "Item",
        quantity: -1,
        category: "Cat",
      };
      const result = createInventorySchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("accepts all valid statuses", () => {
      const statuses = ["IN_STOCK", "LOW_STOCK", "ORDERED", "DISCONTINUED"] as const;
      statuses.forEach((status) => {
        const result = createInventorySchema.safeParse({
          name: "Item",
          quantity: 0,
          category: "Cat",
          status,
        });
        expect(result.success).toBe(true);
        if (result.success) expect(result.data.status).toBe(status);
      });
    });
  });

  describe("updateInventorySchema", () => {
    it("accepts partial update", () => {
      const input = { name: "New Name", quantity: 20 };
      const result = updateInventorySchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe("New Name");
        expect(result.data.quantity).toBe(20);
      }
    });

    it("rejects unknown keys", () => {
      const input = { name: "Ok", extra: "no" };
      const result = updateInventorySchema.safeParse(input);
      expect(result.success).toBe(false);
    });
  });

  describe("inventoryQuerySchema", () => {
    it("accepts empty query", () => {
      const result = inventoryQuerySchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it("accepts q, category, status", () => {
      const input = { q: "widget", category: "Electronics", status: "IN_STOCK" };
      const result = inventoryQuerySchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.q).toBe("widget");
        expect(result.data.category).toBe("Electronics");
        expect(result.data.status).toBe("IN_STOCK");
      }
    });
  });

  describe("inventoryStatusSchema", () => {
    it("accepts all inventory statuses", () => {
      ["IN_STOCK", "LOW_STOCK", "ORDERED", "DISCONTINUED"].forEach((status) => {
        expect(inventoryStatusSchema.safeParse(status).success).toBe(true);
      });
    });

    it("rejects invalid status", () => {
      expect(inventoryStatusSchema.safeParse("PENDING").success).toBe(false);
    });
  });
});
