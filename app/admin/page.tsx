"use client";

/*
 * Owner inbox — open /admin on your deployed site, type the password you
 * set in the ADMIN_PASSWORD environment variable, and read the project
 * inquiries saved by the contact form. Login sets an httpOnly session
 * cookie on the server; the password itself is never stored in the browser.
 */
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Inbox, Lock, LogOut, Trash2 } from "lucide-react";

type Inquiry = {
  id: number;
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
  status: "new" | "read";
  created_at: string;
};

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [rows, setRows] = useState<Inquiry[]>([]);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inquiries", { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as {
        inquiries?: Inquiry[]; unread?: number; error?: string;
      };
      if (res.status === 401) { setAuthed(false); return; }
      if (!res.ok) throw new Error(data.error || "Could not load inquiries.");
      setRows(data.inquiries ?? []);
      setUnread(data.unread ?? 0);
      setAuthed(true);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load inquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const onLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Wrong password.");
      setPassword("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wrong password.");
      setLoading(false);
    }
  };

  const onLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" }).catch(() => {});
    setAuthed(false);
    setRows([]);
    setUnread(0);
  };

  const act = async (method: "PATCH" | "DELETE", body: Record<string, unknown>) => {
    await fetch("/api/admin/inquiries", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    void load();
  };

  return (
    <main className="min-h-screen px-4 py-14 sm:px-6" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <div className="mx-auto max-w-5xl">
        <p className="label" style={{ color: "var(--accent)" }}>Swift Code Studio</p>
        <h1 className="font-display mt-2 flex flex-wrap items-center gap-3 text-4xl font-black uppercase">
          <Inbox size={30} style={{ color: "var(--accent)" }} /> Project Inquiries
          {authed && unread > 0 ? (
            <span className="px-3 py-1 text-xs font-black" style={{ background: "var(--grad)", color: "#fff", borderRadius: 999 }}>
              {unread} new
            </span>
          ) : null}
          {authed ? (
            <button type="button" onClick={() => void onLogout()} className="btn-ghost inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold">
              <LogOut size={15} /> Log out
            </button>
          ) : null}
        </h1>

        {!authed ? (
          <form
            onSubmit={onLogin}
            className="mt-10 max-w-md p-6 sm:p-8"
            style={{ background: "var(--surface)", border: "1.5px solid rgba(255,15,94,.55)", borderRadius: 24 }}
          >
            <label htmlFor="admin-password" className="label mb-2 block" style={{ color: "var(--dim)" }}>
              Admin password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your ADMIN_PASSWORD"
              className="field w-full px-4 py-3.5 text-base"
              style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)", borderRadius: 14 }}
            />
            {error ? (
              <p role="alert" className="mt-3 text-sm font-bold" style={{ color: "var(--danger)" }}>{error}</p>
            ) : null}
            <button type="submit" disabled={loading} className="btn-gold mt-6 inline-flex items-center gap-2 px-8 py-3.5 font-bold disabled:opacity-60">
              <Lock size={16} /> {loading ? "Checking…" : "Open Inbox"}
            </button>
            <p className="mt-4 text-sm" style={{ color: "var(--faint)" }}>
              This is the password you set in the ADMIN_PASSWORD environment variable when deploying (see README).
            </p>
          </form>
        ) : (
          <>
            <p className="mt-2 text-sm" style={{ color: "var(--dim)" }}>
              Submissions from the contact form, saved in your database, newest first.
            </p>
            {error ? (
              <p role="alert" className="mt-4 text-sm font-bold" style={{ color: "var(--danger)" }}>{error}</p>
            ) : null}
            {rows.length === 0 ? (
              <p className="mt-8 px-4 py-8 text-center" style={{ border: "1px dashed var(--border)", color: "var(--dim)", borderRadius: 16 }}>
                No inquiries yet. When a client sends the contact form, it will appear here.
              </p>
            ) : (
              <ul className="mt-8 space-y-3">
                {rows.map((r) => (
                  <li
                    key={r.id}
                    className="p-5"
                    style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, opacity: r.status === "read" ? 0.75 : 1 }}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display text-xl font-extrabold">
                          {r.name}
                          {r.status === "new" ? (
                            <span className="ml-2 px-2 py-0.5 align-middle text-[11px] font-black" style={{ background: "var(--accent)", color: "#fff", borderRadius: 999 }}>
                              NEW
                            </span>
                          ) : null}
                        </p>
                        <a className="link-line break-all text-sm font-bold" href={`mailto:${r.email}`} style={{ color: "var(--accent-2)" }}>
                          {r.email}
                        </a>
                        <p className="label mt-1.5" style={{ color: "var(--faint)" }}>
                          {r.projectType}{r.budget ? ` · ${r.budget}` : ""} · {new Date(r.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => void act("PATCH", { id: r.id, status: r.status === "new" ? "read" : "new" })}
                          className="btn-ghost px-4 py-2 text-sm font-bold"
                        >
                          {r.status === "new" ? "Mark read" : "Mark new"}
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete inquiry from ${r.name}`}
                          onClick={() => void act("DELETE", { id: r.id })}
                          className="btn-ghost grid h-10 w-10 place-items-center"
                          style={{ color: "var(--danger)" }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed" style={{ color: "var(--dim)" }}>{r.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </main>
  );
}
