"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Instagram, RefreshCw } from "lucide-react";

type Conv = {
  igUserId: string;
  lastText: string;
  lastDirection: "in" | "out";
  lastTs: string;
  total: number;
  incoming: number;
  lead: { fullName: string; phone: string; status: string; igUsername?: string } | null;
};
type Msg = { _id: string; direction: "in" | "out"; text: string; ts: string };

const fmt = (d: string) =>
  new Date(d).toLocaleString("uz-UZ", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export default function InstagramInbox() {
  const [convs, setConvs] = useState<Conv[]>([]);
  const [active, setActive] = useState<Conv | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);

  const loadConvs = useCallback(async () => {
    try {
      const r = await fetch("/api/instagram/conversations", { cache: "no-store" });
      if (r.status === 401) return void (window.location.href = "/login?next=/target/new/inbox");
      const j = await r.json();
      setConvs(j.conversations || []);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMsgs = useCallback(async (id: string) => {
    const r = await fetch(`/api/instagram/messages?userId=${encodeURIComponent(id)}`, { cache: "no-store" });
    const j = await r.json();
    setMsgs(j.messages || []);
  }, []);

  useEffect(() => {
    loadConvs();
    const t = setInterval(loadConvs, 15000);
    return () => clearInterval(t);
  }, [loadConvs]);

  useEffect(() => {
    if (!active) return;
    loadMsgs(active.igUserId);
    const t = setInterval(() => loadMsgs(active.igUserId), 10000);
    return () => clearInterval(t);
  }, [active, loadMsgs]);

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a href="/target/new" className="rounded-full border border-white/10 p-2 hover:border-white/30" aria-label="CRM'ga qaytish">
              <ArrowLeft className="h-4 w-4" />
            </a>
            <Instagram className="h-5 w-5 text-pink-400" />
            <h1 className="text-lg font-semibold">Instagram xabarlar</h1>
          </div>
          <button onClick={loadConvs} className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-sm hover:border-white/30">
            <RefreshCw className="h-4 w-4" /> Yangilash
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-[340px_1fr]">
          <section className={`rounded-2xl border border-white/10 bg-slate-900/60 ${active ? "hidden md:block" : ""}`}>
            {loading && <p className="p-4 text-sm text-slate-400">Yuklanmoqda…</p>}
            {!loading && convs.length === 0 && (
              <p className="p-4 text-sm text-slate-400">Hozircha xabar yo'q. Instagram DM kelganda shu yerda ko'rinadi.</p>
            )}
            <ul className="max-h-[75vh] divide-y divide-white/5 overflow-y-auto">
              {convs.map((c) => (
                <li key={c.igUserId}>
                  <button
                    onClick={() => setActive(c)}
                    className={`w-full px-4 py-3 text-left transition hover:bg-white/5 ${active?.igUserId === c.igUserId ? "bg-white/10" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">
                        {c.lead?.fullName && c.lead.fullName !== "Instagram lead"
                          ? c.lead.fullName
                          : c.lead?.igUsername
                            ? `@${c.lead.igUsername}`
                            : `IG …${c.igUserId.slice(-6)}`}
                      </span>
                      <span className="shrink-0 text-xs text-slate-500">{fmt(c.lastTs)}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      {c.lastDirection === "out" ? "Siz: " : ""}
                      {c.lastText}
                    </p>
                    {c.lead?.phone && <p className="mt-0.5 text-xs text-emerald-400">{c.lead.phone}</p>}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className={`rounded-2xl border border-white/10 bg-slate-900/60 ${active ? "" : "hidden md:block"}`}>
            {!active ? (
              <p className="p-6 text-sm text-slate-400">Chapdan suhbatni tanlang.</p>
            ) : (
              <div className="flex max-h-[75vh] flex-col">
                <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
                  <button onClick={() => setActive(null)} className="md:hidden" aria-label="Orqaga">
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <div>
                    <p className="text-sm font-medium">
                      {active.lead?.fullName && active.lead.fullName !== "Instagram lead" ? active.lead.fullName : `IG …${active.igUserId.slice(-6)}`}
                    </p>
                    {active.lead?.phone && <p className="text-xs text-emerald-400">{active.lead.phone}</p>}
                  </div>
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto p-4">
                  {msgs.map((m) => (
                    <div key={m._id} className={`flex ${m.direction === "out" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                          m.direction === "out" ? "bg-pink-600/80 text-white" : "bg-slate-800 text-slate-100"
                        }`}
                      >
                        {m.text}
                        <div className="mt-1 text-[10px] opacity-60">{fmt(m.ts)}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="border-t border-white/10 px-4 py-2 text-xs text-slate-500">
                  Javobni Instagram ilovasida yozing, bu sahifa xabarlarni ko'rsatadi.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
