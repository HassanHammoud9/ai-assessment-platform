"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { readApiMessage } from "@/lib/client-api";
import { eventStatusClass } from "@/lib/status-class";

type EventResponseStatus = "UPCOMING" | "ATTENDING" | "MAYBE" | "DECLINED";

type EventResponse = {
  status: EventResponseStatus;
};

type EventItem = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startsAt: string;
  responses?: EventResponse[];
};

const responseOptions: EventResponseStatus[] = ["ATTENDING", "MAYBE", "DECLINED"];

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState<{ suggestion: string; tags: string[] } | null>(null);

  const loadEvents = async () => {
    const params = new URLSearchParams();
    if (searchQuery) {
      params.set("q", searchQuery);
    }
    if (searchLocation) {
      params.set("location", searchLocation);
    }
    if (fromDate) {
      params.set("from", fromDate);
    }
    if (toDate) {
      params.set("to", toDate);
    }

    const queryString = params.size ? `?${params.toString()}` : "";
    const response = await fetch(`/api/events${queryString}`, { cache: "no-store" });

    if (!response.ok) {
      const details = await readApiMessage(response, "Unable to load events.");
      toast.error(details);
      return;
    }

    const payload = (await response.json()) as { data?: EventItem[] };
    setEvents(payload.data ?? []);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadEvents();
    }, 0);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await loadEvents();
  };

  const onCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const response = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: formData.get("title"),
        location: formData.get("location"),
        description: formData.get("description"),
        startsAt: formData.get("startsAt"),
      }),
    });

    if (!response.ok) {
      const details = await readApiMessage(response, "Create failed.");
      toast.error(details);
      return;
    }

    form.reset();
    toast.success("Event created.");
    await loadEvents();
  };

  const onRespond = async (eventId: string, status: EventResponseStatus) => {
    const response = await fetch(`/api/events/${eventId}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const details = await readApiMessage(response, "RSVP failed.");
      toast.error(details);
      return;
    }

    toast.success("RSVP updated.");
    await loadEvents();
  };

  const onDelete = async (eventId: string) => {
    const response = await fetch(`/api/events/${eventId}`, { method: "DELETE" });

    if (!response.ok) {
      const details = await readApiMessage(response, "Delete failed.");
      toast.error(details);
      return;
    }

    toast.success("Event deleted.");
    await loadEvents();
  };

  const onSuggest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const response = await fetch("/api/ai/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ module: "event", prompt: aiPrompt }),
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
        <p className="kicker">Unified Platform / Module 02</p>
        <h2 className="title">Event Scheduler</h2>
        <p className="subtitle">Publish events, manage attendance decisions, and use AI to refine event plans.</p>
      </header>

      <div className="two-col">
        <article className="panel">
          <div className="panel-head">
            <h3>Create Event</h3>
            <span className="muted">ADMIN, MEMBER</span>
          </div>

          <form onSubmit={onCreate} className="form-grid">
            <div className="form-row">
              <label>
                Title
                <input name="title" required />
              </label>
              <label>
                Location
                <input name="location" placeholder="optional" />
              </label>
            </div>

            <label>
              Start Time
              <input name="startsAt" type="datetime-local" required />
            </label>

            <label>
              Description (optional)
              <textarea name="description" placeholder="Agenda, speakers, preparation notes..." />
            </label>

            <div className="button-row">
              <button className="btn btn-primary" type="submit">
                Publish Event
              </button>
            </div>
          </form>
        </article>

        <article className="panel">
          <div className="panel-head">
            <h3>AI Event Planner</h3>
            <span className="muted">ADMIN, MEMBER</span>
          </div>

          <form onSubmit={onSuggest} className="form-grid">
            <label>
              Prompt
              <textarea
                value={aiPrompt}
                onChange={(event) => setAiPrompt(event.target.value)}
                placeholder="Example: Suggest a concise title, description, and tags for a quarterly inventory planning review."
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
          <h3>Event Feed</h3>
          <span className="muted">ADMIN, MEMBER, VIEWER</span>
        </div>

        <form onSubmit={onSearch} className="form-grid" style={{ marginBottom: "0.9rem" }}>
          <div className="form-row">
            <label>
              Search
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="title or description"
              />
            </label>

            <label>
              Location
              <input
                value={searchLocation}
                onChange={(event) => setSearchLocation(event.target.value)}
                placeholder="optional"
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              From
              <input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
            </label>

            <label>
              To
              <input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
            </label>
          </div>

          <div className="button-row">
            <button className="btn btn-secondary" type="submit">
              Apply Filters
            </button>
            <button className="btn btn-secondary" type="button" onClick={() => void loadEvents()}>
              Refresh
            </button>
          </div>
        </form>

        {events.length === 0 ? (
          <p className="muted">No events match the current filters.</p>
        ) : (
          <div className="list-grid">
            {events.map((eventItem) => {
              const attendeeState = eventItem.responses?.[0]?.status ?? "UPCOMING";

              return (
                <article key={eventItem.id} className="item-card">
                  <div className="item-card-header">
                    <h4>{eventItem.title}</h4>
                    <p className="item-card-meta">{eventItem.location || "No location"}</p>
                  </div>

                  <p>{new Date(eventItem.startsAt).toLocaleString()}</p>
                  <p>{eventItem.description || "No description provided."}</p>

                  <div className="response-actions">
                    <span className="response-actions-label">Your response:</span>
                    <div className="button-row">
                      {responseOptions.map((status) => {
                        const isSelected = status === attendeeState;
                        return (
                          <button
                            key={status}
                            type="button"
                            className={`btn btn-response ${isSelected ? `btn-response-selected ${eventStatusClass(status)}` : "btn-secondary"}`}
                            onClick={() => void onRespond(eventItem.id, status)}
                            aria-pressed={isSelected}
                          >
                            {status}
                          </button>
                        );
                      })}
                    </div>
                    <button className="btn btn-danger" type="button" onClick={() => void onDelete(eventItem.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </article>
    </section>
  );
}
