"use client";
import { useState } from "react";

export default function Home() {
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function trigger() {
    setLoading(true);
    setStatus("");
    try {
      const res = await fetch("/api/cron/daily", { method: "POST" });
      const data = await res.json();
      setStatus(JSON.stringify(data, null, 2));
    } catch (e: any) {
      setStatus(e?.message || "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: 28, marginBottom: 12 }}>Auto YouTube Publisher</h1>
      <p style={{ opacity: 0.8, marginBottom: 24 }}>
        Generates a trend-based script, produces an AI video, and uploads to YouTube.
      </p>
      <button onClick={trigger} disabled={loading} style={{
        background: '#4F46E5', color: 'white', padding: '10px 16px', borderRadius: 8,
        border: 'none', cursor: 'pointer', opacity: loading ? 0.7 : 1
      }}>
        {loading ? 'Working?' : 'Run pipeline now'}
      </button>
      {status && (
        <pre style={{ background: '#0E1326', padding: 16, marginTop: 24, borderRadius: 8, overflowX: 'auto' }}>{status}</pre>
      )}
      <div style={{ marginTop: 32, fontSize: 12, opacity: 0.7 }}>
        Daily schedule runs via Vercel Cron at 09:00 UTC hitting /api/cron/daily
      </div>
    </div>
  );
}
