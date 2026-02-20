"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { readApiMessage } from "@/lib/client-api";
import { inventoryStatusClass } from "@/lib/status-class";

type InventoryStatus = "IN_STOCK" | "LOW_STOCK" | "ORDERED" | "DISCONTINUED";

type InventoryItem = {
  id: string;
  name: string;
  quantity: number;
  category: string;
  status: InventoryStatus;
};

const statusOptions: InventoryStatus[] = ["IN_STOCK", "LOW_STOCK", "ORDERED", "DISCONTINUED"];

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [searchStatus, setSearchStatus] = useState<InventoryStatus | "">("");
  const [draftStatus, setDraftStatus] = useState<Record<string, InventoryStatus>>({});
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState<{ suggestion: string; tags: string[] } | null>(null);

  const loadItems = async () => {
    const params = new URLSearchParams();
    if (searchQuery) {
      params.set("q", searchQuery);
    }
    if (searchCategory) {
      params.set("category", searchCategory);
    }
    if (searchStatus) {
      params.set("status", searchStatus);
    }

    const queryString = params.size ? `?${params.toString()}` : "";
    const response = await fetch(`/api/inventory${queryString}`, { cache: "no-store" });

    if (!response.ok) {
      const details = await readApiMessage(response, "Unable to load inventory.");
      toast.error(details);
      return;
    }

    const payload = (await response.json()) as { data?: InventoryItem[] };
    const rows = payload.data ?? [];

    setItems(rows);
    setDraftStatus(
      rows.reduce<Record<string, InventoryStatus>>((acc, item) => {
        acc[item.id] = item.status;
        return acc;
      }, {}),
    );
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadItems();
    }, 0);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await loadItems();
  };

  const onCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const response = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        quantity: Number(formData.get("quantity")),
        category: formData.get("category"),
        status: formData.get("status"),
        description: formData.get("description"),
      }),
    });

    if (!response.ok) {
      const details = await readApiMessage(response, "Create failed.");
      toast.error(details);
      return;
    }

    form.reset();
    toast.success("Inventory item created.");
    await loadItems();
  };

  const onUpdateStatus = async (id: string) => {
    const status = draftStatus[id];

    const response = await fetch(`/api/inventory/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const details = await readApiMessage(response, "Update failed.");
      toast.error(details);
      return;
    }

    toast.success("Status updated.");
    await loadItems();
  };

  const onDelete = async (id: string) => {
    const response = await fetch(`/api/inventory/${id}`, { method: "DELETE" });

    if (!response.ok) {
      const details = await readApiMessage(response, "Delete failed.");
      toast.error(details);
      return;
    }

    toast.success("Item deleted.");
    await loadItems();
  };

  const onSuggest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const response = await fetch("/api/ai/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ module: "inventory", prompt: aiPrompt }),
    });

    if (!response.ok) {
      const details = await readApiMessage(response, "AI suggestion failed.");
      toast.error(details);
      return;
    }

    const payload = (await response.json()) as {
      data?: { suggestion: string; tags: string[] };
    };

    setAiResult(payload.data ?? null);
  };

  return (
    <section className="page">
      <header className="hero">
        <p className="kicker">Unified Platform / Module 01</p>
        <h2 className="title">Inventory Management</h2>
        <p className="subtitle">Track stock, adjust status, and generate AI-assisted metadata in one workflow.</p>
      </header>

      <div className="two-col">
        <article className="panel">
          <div className="panel-head">
            <h3>Create Inventory Item</h3>
            <span className="muted">ADMIN, MEMBER</span>
          </div>

          <form onSubmit={onCreate} className="form-grid">
            <div className="form-row">
              <label>
                Item Name
                <input name="name" required />
              </label>
              <label>
                Category
                <input name="category" required />
              </label>
            </div>

            <div className="form-row">
              <label>
                Quantity
                <input name="quantity" type="number" min={0} required />
              </label>
              <label>
                Status
                <select name="status" defaultValue="IN_STOCK">
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Notes (optional)
              <textarea name="description" placeholder="Supplier notes, shelf location, reorder hints..." />
            </label>

            <div className="button-row">
              <button className="btn btn-primary" type="submit">
                Save Item
              </button>
            </div>
          </form>
        </article>

        <article className="panel">
          <div className="panel-head">
            <h3>AI Suggestion Assistant</h3>
            <span className="muted">ADMIN, MEMBER</span>
          </div>

          <form onSubmit={onSuggest} className="form-grid">
            <label>
              Prompt
              <textarea
                value={aiPrompt}
                onChange={(event) => setAiPrompt(event.target.value)}
                placeholder="Example: Suggest category and stock status for imported brake pads and include useful tags."
                required
              />
            </label>

            <div className="button-row">
              <button className="btn btn-primary" type="submit">
                Generate Suggestion
              </button>
            </div>
          </form>

          {aiResult ? (
            <div className="item-card" style={{ marginTop: "0.9rem" }}>
              <h4>Suggestion</h4>
              <p>{aiResult.suggestion}</p>
              <div className="button-row">
                {aiResult.tags.map((tag) => (
                  <span key={tag} className="btn-chip">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </article>
      </div>

      <article className="panel">
        <div className="panel-head">
          <h3>Inventory Records</h3>
          <span className="muted">ADMIN, MEMBER, VIEWER</span>
        </div>

        <form onSubmit={onSearch} className="form-grid" style={{ marginBottom: "0.9rem" }}>
          <div className="form-row">
            <label>
              Search
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="name or category"
              />
            </label>

            <label>
              Category
              <input
                value={searchCategory}
                onChange={(event) => setSearchCategory(event.target.value)}
                placeholder="optional"
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              Status
              <select
                value={searchStatus}
                onChange={(event) => setSearchStatus(event.target.value as InventoryStatus | "")}
              >
                <option value="">All</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <div className="button-row" style={{ alignItems: "end" }}>
              <button className="btn btn-secondary" type="submit">
                Apply Filters
              </button>
              <button className="btn btn-secondary" type="button" onClick={() => void loadItems()}>
                Refresh
              </button>
            </div>
          </div>
        </form>

        {items.length === 0 ? (
          <p className="muted">No records found for the selected filters.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.category}</td>
                    <td>{item.quantity}</td>
                    <td>
                      <span className={`status-badge ${inventoryStatusClass(item.status)}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="button-row">
                        <select
                          value={draftStatus[item.id] ?? item.status}
                          onChange={(event) =>
                            setDraftStatus((current) => ({
                              ...current,
                              [item.id]: event.target.value as InventoryStatus,
                            }))
                          }
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                        <button className="btn btn-secondary" type="button" onClick={() => void onUpdateStatus(item.id)}>
                          Save
                        </button>
                        <button className="btn btn-danger" type="button" onClick={() => void onDelete(item.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}
