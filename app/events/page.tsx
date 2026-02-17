"use client";

import { FormEvent, useEffect, useState } from "react";

type EventItem = {
  id: string;
  title: string;
  location: string | null;
  startsAt: string;
};

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [message, setMessage] = useState("");

  const loadEvents = async () => {
    const response = await fetch("/api/events", { cache: "no-store" });
    const payload = await response.json();
    setEvents(payload.data ?? []);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadEvents();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const onCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: formData.get("title"),
        location: formData.get("location"),
        startsAt: formData.get("startsAt"),
      }),
    });

    if (!response.ok) {
      setMessage("Create failed (check role/auth).");
      return;
    }

    setMessage("Event created.");
    event.currentTarget.reset();
    await loadEvents();
  };

  return (
    <section className="stack">
      <h2>Events</h2>
      <form onSubmit={onCreate} className="card form">
        <label>
          Title
          <input name="title" required />
        </label>
        <label>
          Location
          <input name="location" />
        </label>
        <label>
          Start time
          <input name="startsAt" type="datetime-local" required />
        </label>
        <button type="submit">Create Event</button>
      </form>

      <p>{message}</p>

      <article className="card">
        <h3>Events</h3>
        <ul>
          {events.map((eventItem) => (
            <li key={eventItem.id}>
              {eventItem.title} | {eventItem.location ?? "no location"} | {new Date(eventItem.startsAt).toLocaleString()}
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}
