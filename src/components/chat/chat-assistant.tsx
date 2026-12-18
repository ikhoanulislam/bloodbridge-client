"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { apiRequest, ApiError } from "@/lib/api-client";
import "./chat-assistant.css";

type Turn = { question: string; answer: string };
const suggestions = [
  "Who can donate blood?",
  "How should I prepare for blood donation?",
  "What happens during blood donation?",
  "রক্তদানের পরে কী খেয়াল রাখা উচিত?",
];

export function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [login, setLogin] = useState(false);
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const title = useId();
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [turns, pending, error]);
  useEffect(() => () => request.current?.abort(), []);

  function reset() {
    request.current?.abort();
    request.current = null;
    setTurns([]); setPending(""); setMessage(""); setError(""); setLogin(false); setBusy(false);
  }
  function close() {
    reset(); setOpen(false); launcher.current?.focus();
  }
  async function submit(question: string) {
    const q = question.trim();
    if (!q || q.length > 500 || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true); setPending(q); setMessage(""); setError(""); setLogin(false);
    try {
      const result = await apiRequest<{ success: boolean; answer: string }>("/api/chat", {
        method: "POST", signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q })
      });
      if (!controller.signal.aborted) {
        if (!result.success || !result.answer) throw new Error("No answer was returned.");
        setTurns(previous => [...previous.slice(-9), { question: q, answer: result.answer }]);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setMessage(q);
        const authError = err instanceof ApiError && err.status === 401;
        setLogin(authError);
        setError(authError ? "Please sign in to ask BloodBridge AI." :
          err instanceof ApiError && err.status === 429 ? "Question limit reached. Please try again later." :
          "Unable to get an answer. Please try again.");
      }
    } finally {
      if (request.current === controller) {
        request.current = null; setBusy(false); setPending("");
      }
    }
  }
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); void submit(message);
  }
  return (
    <div className="bbc-root">
      <button ref={launcher} type="button" className="bbc-launch" aria-label={open ? "Close BloodBridge AI" : "Open BloodBridge AI"} aria-expanded={open} aria-controls={title} onClick={() => open ? close() : setOpen(true)}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 5h16v12H9l-5 4V5Z" strokeLinejoin="round"/><path d="M8 10h8M8 13h5"/></svg>
        <span>{open ? "Close" : "Ask AI"}</span>
      </button>
      {open && <section id={title} className="bbc-panel" role="region" aria-label="BloodBridge AI assistant" onKeyDown={e => { if (e.key === "Escape") close(); }}>
        <header className="bbc-header">
          <div className="bbc-logo" aria-hidden="true">♥</div>
          <div><h2>BloodBridge AI</h2><p>Blood donation education</p></div>
          <button type="button" className="bbc-icon" onClick={close} aria-label="Close assistant">×</button>
        </header>
        <div className="bbc-chat" ref={list} aria-live="polite" aria-busy={busy}>
          <p className="bbc-bubble bbc-ai">Hi! Ask me a general question about blood donation. বাংলা বা English-এ প্রশ্ন করতে পারেন।</p>
          {turns.length === 0 && !pending && <div className="bbc-suggestions">
            {suggestions.map(q => <button key={q} type="button" onClick={() => void submit(q)} disabled={busy}>{q}</button>)}
          </div>}
          {turns.map((turn, i) => <div className="bbc-turn" key={i}>
            <p className="bbc-bubble bbc-user">{turn.question}</p><p className="bbc-bubble bbc-ai">{turn.answer}</p>
          </div>)}
          {pending && <div className="bbc-turn"><p className="bbc-bubble bbc-user">{pending}</p><p className="bbc-bubble bbc-ai bbc-thinking">Thinking<span>…</span></p></div>}
          {error && <div className="bbc-error" role="alert">{error}{login && <Link href="/login" onClick={close}> Sign in →</Link>}</div>}
        </div>
        <form className="bbc-form" onSubmit={onSubmit}>
          <label className="bbc-label" htmlFor={title + "-message"}>Your general question</label>
          <div className="bbc-input-row">
            <textarea ref={input} id={title + "-message"} value={message} onChange={e => setMessage(e.target.value)} placeholder="Ask about blood donation…" rows={2} maxLength={500} disabled={busy}/>
            <button type="submit" disabled={busy || !message.trim()} aria-label="Send question">↑</button>
          </div>
          <div className="bbc-actions"><small>{message.length}/500</small><button type="button" onClick={reset}>Clear chat</button></div>
        </form>
        <footer className="bbc-footer">General education only. Consult a healthcare professional for personal advice. Questions are sent to an AI provider; do not enter personal or medical records.
          <div><a href="https://www.who.int/campaigns/world-blood-donor-day/who-can-give-blood" target="_blank" rel="noreferrer">WHO donor guidance ↗</a><a href="https://www.redcrossblood.org/donate-blood/blood-donation-process/before-during-after.html" target="_blank" rel="noreferrer">Donation tips ↗</a></div>
        </footer>
      </section>}
    </div>
  );
}