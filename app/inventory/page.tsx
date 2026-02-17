"use client";

import { FormEvent, useEffect, useState } from "react";

type InventoryItem = {
  id: string;
  name: string;
  quantity: number;
  category: string;
  status: string;
};

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [message, setMessage] = useState("");

  const loadItems = async () => {
    const response = await fetch("/api/inventory", { cache: "no-store" });
    const payload = await response.json();
    setItems(payload.data ?? []);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadItems();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const onCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        quantity: Number(formData.get("quantity")),
        category: formData.get("category"),
        status: formData.get("status"),
      }),
    });

    if (!response.ok) {
      setMessage("Create failed (check role/auth).");
      return;
    }

    setMessage("Item created.");
    event.currentTarget.reset();
    await loadItems();
  };

  return (
    <section className="stack">
      <h2>Inventory</h2>
      <form onSubmit={onCreate} className="card form">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Quantity
          <input name="quantity" type="number" min={0} required />
        </label>
        <label>
          Category
          <input name="category" required />
        </label>
        <label>
          Status
          <select name="status" defaultValue="IN_STOCK">
            <option value="IN_STOCK">IN_STOCK</option>
            <option value="LOW_STOCK">LOW_STOCK</option>
            <option value="ORDERED">ORDERED</option>
            <option value="DISCONTINUED">DISCONTINUED</option>
          </select>
        </label>
        <button type="submit">Add Item</button>
      </form>

      <p>{message}</p>

      <article className="card">
        <h3>Items</h3>
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              {item.name} | {item.category} | qty {item.quantity} | {item.status}
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}
