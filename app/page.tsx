import Link from "next/link";

const endpoints = [
  "POST /api/auth/register",
  "POST /api/auth/login",
  "GET /api/inventory",
  "POST /api/inventory",
  "GET /api/events",
  "POST /api/events",
  "POST /api/invitations",
  "POST /api/ai/suggest",
];

export default function HomePage() {
  return (
    <section className="stack">
      <h2>Inventory + Event Scheduler</h2>
      <p>This app includes custom auth, RBAC, invitations, and AI suggestions.</p>

      <div className="grid">
        <article className="card">
          <h3>Inventory Module</h3>
          <p>Manage stock items with status tracking and search.</p>
          <Link href="/inventory">Open Inventory</Link>
        </article>

        <article className="card">
          <h3>Event Module</h3>
          <p>Create events, RSVP, and invite participants.</p>
          <Link href="/events">Open Events</Link>
        </article>
      </div>

      <article className="card">
        <h3>Core API</h3>
        <ul>
          {endpoints.map((endpoint) => (
            <li key={endpoint}>{endpoint}</li>
          ))}
        </ul>
      </article>
    </section>
  );
}
