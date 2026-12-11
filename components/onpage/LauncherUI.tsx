"use client";

/* ── on-page launcher UI, shared by /onpage/ui (the gallery) and
   /onpage/brightline (the full page with a configuration picker):
   the TARS 3.0 chat, our Composer and Button, and the corner launcher. */

import { useEffect, useRef, useState } from "react";
import { ArrowUp, MessageCircle, Plus, Sparkles, X } from "lucide-react";

/* Brightline's own accent, from their production stylesheet
   (--color-brightline-orange; see app/brightline/content.ts). Everything
   else is derived from it: the send button wears it, the chips are a pale
   tint of it, and the ring and sparkle are it. */
/* Brightline's messenger accent, as configured (#F9AD2D) */
export const ACCENT = "#F9AD2D";
/* WCAG contrast of white on a hex colour */
export function contrastWhite(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}
export const INK = "#1F2A44";
export const BODY = "#4B5563";
export const MUTED = "#8A8A8A";
export const LINE = "#ECECEF";
export const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
/* accessible pairs (WCAG 2.2 AA): the link amber is 5.1:1 on the page, the
   field's placeholder 4.8:1 on white, and icons on the orange are navy (5.3:1)
   rather than white (2.7:1) */
export const LINK = "#9A5B00";
export const HINT = "#6B7280";
export const ON_ACCENT = "#1F2A44";
/* the send button: always the accent, a solid rounded square with a navy
   arrow (7.1:1), as on the Global Payments composer */
const SEND = (dark?: boolean) => ({ background: ACCENT, color: "#1F2A44", boxShadow: dark ? undefined : "0 1px 2px rgba(31,42,68,0.12)", transition: "transform 150ms" });
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A5B00]";
export const tint = (p: number, b = "white") => `color-mix(in oklab, ${ACCENT} ${p}%, ${b})`;

export const REPLIES: [RegExp, string][] = [
  [/adhd/i, "Yes, we evaluate ADHD in kids and teens, ages 4 to 17. It's a parent intake, then a 2–3 hour assessment, in person or by video. You'll get a report with clear next steps. Most major plans cover it. Want me to check yours?"],
  [/anxious|anxiety/i, "I'm sorry it's been hard. Is your child safe right now? If so, I can tell you how our anxiety program works."],
  [/online/i, "Yes. Most of our therapy and psychiatry visits can happen by secure video, in NY, NJ, CT and MA. Want me to find an online clinician for your child?"],
  [/insurance|cost|covered/i, "We're in network with Aetna, Cigna, Anthem and most major plans. Which one do you have?"],
  [/still have a question/i, "Of course. What would you like to know? I can help with what we treat, costs and insurance, or booking a first visit."],
  [/\btherapy\b|\bright (path|for)\b/i, "Good question. Tell me a little about what you're seeing, and I'll say whether this path fits."],
  [/care team|talk to (someone|us|sales)/i, "Of course. Our care team can help with finding the right clinician, insurance and booking a first visit. To point you the right way: how old is your child, and what have you been noticing?"],
  [/.*/, "I'm here to help. Tell me a little about your child, their age and what's been going on, and I'll point you to the right care."],
];
export const reply = (q: string) => REPLIES.find(([re]) => re.test(q))![1];

export const css = `
  @keyframes ou-win { from { opacity: 0; transform: translateY(12px) scale(0.97); } to { opacity: 1; transform: none; } }
  @keyframes ou-grow { from { opacity: 0.4; max-height: 52px; } to { opacity: 1; max-height: 420px; } }
  @keyframes ou-down { from { opacity: 0; transform: translateY(-6px); max-height: 0; } to { opacity: 1; transform: none; max-height: 420px; } }
  @keyframes ou-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
  @keyframes ou-dot { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }
`;

/* ── the chat, in the TARS 3.0 dress ── */
export type Line = { who: "user" | "agent"; text: string };
export function useThread(first: string | null, seed?: Line[]) {
  const [lines, setLines] = useState<Line[]>(seed ?? (first ? [{ who: "user", text: first }] : []));
  const [typing, setTyping] = useState(!seed && !!first);
  useEffect(() => {
    if (!typing) return;
    const last = lines[lines.length - 1];
    const id = setTimeout(() => {
      setLines((l) => [...l, { who: "agent", text: reply(last?.text ?? "") }]);
      setTyping(false);
    }, 1100);
    return () => clearTimeout(id);
  }, [typing, lines]);
  const send = (t: string) => {
    setLines((l) => [...l, { who: "user", text: t }]);
    setTyping(true);
  };
  const reset = () => {
    setLines([]);
    setTyping(false);
  };
  return { lines, typing, send, reset };
}

/* where an element-triggered chat came from, shown above the first question:
   "From: ADHD support", so the chat stays tied to the page */
export function Source({ from }: { from: string }) {
  return (
    <div className="flex justify-end">
      <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px]" style={{ borderColor: LINE, color: MUTED }}>
        <span aria-hidden>↳</span> From: <span className="font-medium" style={{ color: INK }}>{from}</span>
      </span>
    </div>
  );
}

export function Chat({ first, seed, onClose, mode, height = 360, dark, source }: { first: string | null; seed?: Line[]; onClose: () => void; mode: "window" | "inline" | "panel"; height?: number | string; dark?: boolean; source?: string }) {
  const { lines, typing, send } = useThread(first, seed);
  const [draft, setDraft] = useState("");
  /* keep the newest line in view, scrolling only the thread (never the page) */
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = box.current;
    if (b) b.scrollTop = b.scrollHeight;
  }, [lines.length, typing]);
  const anim = mode === "window" ? `ou-win 320ms ${EASE} both` : undefined;
  /* docked as the side panel it has room: a bigger header and message field */
  const big = mode === "panel";
  return (
    <div className={`flex flex-col overflow-hidden bg-white text-left ${mode === "panel" ? "" : "rounded-2xl"}`} style={{ height, animation: anim, boxShadow: mode === "panel" ? undefined : mode === "window" ? "0 24px 60px -20px rgba(20,10,40,0.45), 0 0 0 1px rgba(0,0,0,0.05)" : dark ? "0 0 0 1px rgba(255,255,255,0.15)" : `0 0 0 1px ${LINE}` }}>
      <div className={`flex shrink-0 items-center border-b ${big ? "h-16 gap-3 px-4" : "h-12 gap-2.5 px-3"}`} style={{ borderColor: LINE }}>
        <span className={`grid place-items-center rounded-full ${big ? "size-10" : "size-8"}`} style={{ background: tint(18) }}>
          <svg viewBox="0 0 24 24" className={big ? "size-5" : "size-4"} fill={ACCENT}><circle cx="12" cy="12" r="4" /><g stroke={ACCENT} strokeWidth="2" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="12" y1="2.5" x2="12" y2="5" transform={`rotate(${a} 12 12)`} />)}</g></svg>
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className={`font-semibold ${big ? "text-[15px]" : "text-[13px]"}`} style={{ color: INK }}>Brightline</div>
          <div className={big ? "text-[12.5px]" : "text-[11px]"} style={{ color: MUTED }}>Care team · Kids & teens</div>
        </div>
        <button onClick={onClose} aria-label="Close" className={`grid place-items-center rounded-full hover:bg-[#F3F2F6] ${big ? "size-9" : "size-7"}`}><X className={big ? "size-5" : "size-4"} style={{ color: MUTED }} /></button>
      </div>
      <div ref={box} className={`min-h-0 flex-1 overflow-y-auto leading-relaxed ${big ? "space-y-3 px-5 py-4 text-[14px]" : "space-y-2.5 px-3.5 py-3 text-[12.5px]"}`}>
        {!lines.length && <p style={{ color: INK }}>Hi! I can help you find care for your child, check insurance, or book a visit. What&apos;s going on?</p>}
        {source && <Source from={source} />}
        {lines.map((l, k) =>
          l.who === "user" ? (
            <div key={k} className="flex justify-end" style={{ animation: "ou-in 220ms ease-out both" }}>
              <div className="max-w-[82%] rounded-[18px] rounded-br-md px-3 py-1.5" style={{ background: tint(22), color: INK }}>{l.text}</div>
            </div>
          ) : (
            <p key={k} style={{ color: INK, animation: "ou-in 260ms ease-out both" }}>{l.text}</p>
          ),
        )}
        {typing && (
          <div className="flex items-center gap-1.5 text-[11.5px]" style={{ color: ACCENT }}>
            <Sparkles className="size-3.5" /> Thinking
            {[0, 1, 2].map((d) => <span key={d} className="size-1 rounded-full" style={{ background: ACCENT, animation: `ou-dot 1s ${d * 0.15}s infinite` }} />)}
          </div>
        )}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { send(draft.trim()); setDraft(""); } }} className={`flex shrink-0 items-center gap-1 rounded-full border ${big ? "m-3 h-14 pl-1.5 pr-1.5" : "m-2 h-10 pl-1 pr-1"}`} style={{ borderColor: tint(40) }}>
        <span className={`grid place-items-center rounded-full bg-[#F3F2F6] ${big ? "size-11" : "size-8"}`}><Plus className={big ? "size-4" : "size-3.5"} style={{ color: INK }} /></span>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type your message…" className={`min-w-0 flex-1 bg-transparent px-1.5 outline-none placeholder:text-[#6B7280] ${big ? "text-[15px]" : "text-[12.5px]"}`} />
        <button type="submit" disabled={!draft.trim()} aria-label="Send" className={`grid place-items-center rounded-full disabled:opacity-40 ${big ? "size-11" : "size-8"} ${FOCUS}`} style={{ color: ON_ACCENT, background: ACCENT }}><ArrowUp className={big ? "size-4" : "size-3.5"} /></button>
      </form>
    </div>
  );
}


/* ── the real composer launcher's two signs of life (GlassComposer) ──
   The placeholder types a sample question, holds it for a reading pause,
   erases it and moves on, at the composer's own pace; and a hairline of
   light travels round the pill, a spinning conic gradient masked to a 2px
   ring. Both stop while the field is in use. */
const TYPE_MS = 45;
const ERASE_MS = 22;
const holdFor = (q: string) => 600 + q.trim().split(/\s+/).length * 280;
const SAMPLES = ["How does an ADHD evaluation work?", "Do you take Aetna?", "Can my teen see someone online?", "What ages do you see?", "How soon can we start?"];
export function useRotatingPlaceholder(active: boolean, samples = SAMPLES) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<"typing" | "holding" | "erasing">("typing");
  useEffect(() => {
    if (!active) return;
    const full = samples[i];
    if (phase === "typing") {
      if (typed.length === full.length) {
        const t = setTimeout(() => setPhase("holding"), 0);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setTyped(full.slice(0, typed.length + 1)), TYPE_MS);
      return () => clearTimeout(t);
    }
    if (phase === "holding") {
      const t = setTimeout(() => setPhase("erasing"), holdFor(full));
      return () => clearTimeout(t);
    }
    if (typed.length === 0) {
      const t = setTimeout(() => {
        setI((k) => (k + 1) % samples.length);
        setPhase("typing");
      }, 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTyped(full.slice(0, typed.length - 1)), ERASE_MS);
    return () => clearTimeout(t);
  }, [active, phase, typed, i, samples]);
  return typed;
}
export function Ring({ show, color = ACCENT }: { show: boolean; color?: string }) {
  if (!show) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit] motion-reduce:hidden" style={{ padding: 2, WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)", WebkitMaskComposite: "xor", mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)", maskComposite: "exclude" }}>
      <span className="absolute left-1/2 top-1/2 aspect-square w-[150%] -translate-x-1/2 -translate-y-1/2 animate-spin" style={{ background: `conic-gradient(${color} 0deg, color-mix(in srgb, ${color} 55%, transparent) 30deg, transparent 90deg, transparent 270deg, color-mix(in srgb, ${color} 40%, transparent) 330deg, ${color} 360deg)`, animationDuration: "5200ms", animationTimingFunction: "linear" }} />
    </span>
  );
}

/* ── the launchers, as we draw them ── */
/* suggestion chips filled with a light tint of the brand, as recovery.com
   does: white and outlined, as on the Global Payments composer, warming to the accent on hover.
   (An accent-tinted fill was tried and reverted: on a tinted section
   background the chips vanished into the panel.) */
const CHIP_BG = "white";
const CHIP_HOVER = tint(10);

/* the composer's colours, as recovery.com: ONE colour, the accent, at three
   strengths (with or without the section background) — all derived, so any accent works:
     the accent itself → send button and composer icon
     the accent's ink  → heading and chip text (the accent rule: accent text
                         is the dark ink, deriveShades' L×0.8 clamped .28–.50,
                         so a light accent like yellow stays readable; a dark
                         accent like #004E6C is its own ink)
     lightest tint     → the panel;  a step stronger → the chips
   Tints are built in OKLCH at the accent's hue (a plain white mix of yellow
   goes beige). The bar stays white. On the panel nothing has a border; without it the bar
   keeps a light accent edge so it holds its shape on the page. */
const A = ACCENT;
const rel = (L: string, C: string) => `oklch(from ${A} ${L} ${C} h)`;
const inkA = rel("clamp(0.28, calc(l * 0.8), 0.5)", "calc(c * 0.8)");
const panelBg = rel("0.972", "calc(c * 0.25)");
const chipBg = rel("0.925", "calc(c * 0.5)");
const chipHover = rel("0.89", "calc(c * 0.65)");
const chipEdge = rel("0.78", "calc(c * 0.55)");
/* the arrow: white on a dark accent, the ink on a light one (whichever reads) */
/* text ON the accent fill: the ink (L 0.5) is fine on light tints but too
   light on the accent itself (~3:1 on Brightline's yellow), so a fill gets a
   much deeper shade of the accent (L 0.3, ~7:1) */
const onFillA = rel("0.3", "calc(c * 0.5)");
const sendStyle = { ...SEND(false), background: A, color: contrastWhite(A) >= 4.5 ? "white" : onFillA };
/* placeholder: a quiet grey at the accent's hue, ≥ 4.5:1 on white */
const hint = rel("0.55", "0.02");
/* the bar's edge when there is no panel behind it */
const barEdge = rel("0.88", "calc(c * 0.35)");

export const CHIPS = ["My child is anxious", "ADHD evaluation", "Insurance & cost", "Online therapy"];
export function Composer({ onAsk, dark, size = "m" }: { onAsk: (q: string) => void; dark?: boolean; size?: "s" | "m" | "l" }) {
  const [draft, setDraft] = useState("");
  const [focus, setFocus] = useState(false);
  const h = size === "s" ? 40 : size === "l" ? 58 : 46;
  const big = size === "l";
  const live = big && !focus && !draft;
  const rolling = useRotatingPlaceholder(live);
  return (
    <div className="w-full">
      <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) onAsk(draft.trim()); }} className="relative flex items-center gap-2 rounded-xl border pl-4 pr-1.5 transition-shadow focus-within:shadow-[0_0_0_3px_rgba(249,173,45,0.25)]" style={{ height: h, background: dark ? "rgba(255,255,255,0.08)" : "white", borderColor: dark ? "rgba(255,255,255,0.22)" : barEdge }}>
        <Sparkles className="size-4 shrink-0" style={{ color: dark ? tint(55) : ACCENT }} />
        {/* plain grey placeholder: no fake cursor */}
        <Ring show={live} />
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} placeholder={live ? rolling : "Ask about care for your child…"} aria-label="Ask Brightline a question" className={`min-w-0 flex-1 bg-transparent outline-none ${big ? "text-[15px]" : "text-[13px]"} ${dark ? "placeholder:text-white/70" : "placeholder:text-[var(--hint)]"}`} style={{ color: dark ? "white" : INK, ["--hint" as string]: hint }} />
        <button type="submit" aria-label="Ask" className={`grid shrink-0 place-items-center rounded-lg transition-transform enabled:hover:scale-105 ${FOCUS}`} style={{ ...(dark ? SEND(dark) : sendStyle), width: h - 12, height: h - 12 }}><ArrowUp className={big ? "size-[21px]" : "size-4"} strokeWidth={2.5} /></button>
      </form>
      <div className={`flex flex-wrap ${big ? "mt-3.5 gap-2" : "mt-2 gap-1.5"}`}>
        {CHIPS.map((c) => (
          <button key={c} onClick={() => onAsk(c)} className={`rounded-full transition-colors ${FOCUS} ${big ? "px-4 py-2 text-[14px]" : "px-2.5 py-1 text-[11.5px]"} ${!dark ? "border border-transparent bg-[var(--chip)] hover:border-[var(--chip-edge)] hover:bg-[var(--chip-hover)]" : "border"}`} style={{ borderColor: dark ? "rgba(255,255,255,0.25)" : undefined, color: dark ? "white" : inkA, background: dark ? "transparent" : undefined, ["--chip" as string]: chipBg, ["--chip-hover" as string]: chipHover, ["--chip-edge" as string]: chipEdge }}>
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
/* the accent rule for anything filled with the accent (button, corner
   launcher, send): white on a dark accent, the accent's ink on a light one */
const ON_A = contrastWhite(ACCENT) >= 4.5 ? "white" : `oklch(from ${ACCENT} 0.3 calc(c * 0.5) h)`;
/* the editor's Button options: Filled or Stroke (the stroke in the label's
   colour), the icon on or off, and its dark-background look */
const INK_A = `oklch(from ${ACCENT} clamp(0.28, calc(l * 0.8), 0.5) calc(c * 0.8) h)`;
const ON_DARK_A = `oklch(from ${ACCENT} 0.88 min(c, 0.09) h)`;
/* Size, as the editor's: Small 40 / Medium 48 / Large 56 tall */
const BTN_SIZE = { s: { h: 40, px: 20, fs: 13.5, ic: 15 }, m: { h: 48, px: 24, fs: 14.5, ic: 17 }, l: { h: 56, px: 28, fs: 16, ic: 19 } };
export function TarsButton({ onClick, label = "Talk to our care team", variant = "fill", icon = true, dark, size = "s" }: { onClick: () => void; label?: string; variant?: "fill" | "stroke"; icon?: boolean; dark?: boolean; size?: "s" | "m" | "l" }) {
  const z = BTN_SIZE[size];
  const ink = dark ? ON_DARK_A : INK_A;
  const look = variant === "stroke" ? { color: ink, background: "transparent", border: `1.5px solid ${ink}` } : { color: ON_A, background: ACCENT };
  return (
    <button onClick={onClick} className={`inline-flex items-center gap-2 rounded-full font-medium transition-transform hover:-translate-y-px ${FOCUS}`} style={{ ...look, height: z.h, paddingInline: z.px, fontSize: z.fs }}>
      {icon && <Sparkles style={{ width: z.ic, height: z.ic }} />} {label}
    </button>
  );
}

/* ── the corner launcher ── */
export function Corner({ show }: { show: boolean }) {
  return (
    <div className="pointer-events-none absolute bottom-3 right-3 transition-all duration-300" style={{ opacity: show ? 1 : 0, transform: show ? "none" : "translateY(8px) scale(0.9)" }}>
      <span className="grid size-11 place-items-center rounded-full shadow-lg" style={{ color: ON_A, background: ACCENT }}><MessageCircle className="size-5" /></span>
    </div>
  );
}


/* ── the answer card: the Composer's small reply ───────────────────────────
   Not the whole messenger: just the question and the answer, sized to fit
   them (up to a cap, then it scrolls). The newest answer streams in a word
   at a time. "Open full chat" carries the conversation into the messenger;
   × closes it. When the card has taken the composer's place it brings its
   own slim follow-up field; otherwise the composer above stays the way to
   ask more. */
function Streamed({ text, live, onDone }: { text: string; live: boolean; onDone?: () => void }) {
  const words = text.split(" ");
  const [n, setN] = useState(live ? 0 : words.length);
  useEffect(() => {
    if (n >= words.length) {
      onDone?.();
      return;
    }
    const id = setTimeout(() => setN((k) => k + 1), 45);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, words.length]);
  return <>{words.slice(0, n).join(" ")}</>;
}

export function AnswerCard({ lines, typing, onClose, onExpand, onAsk, dark, max = 340, source }: { lines: Line[]; typing: boolean; onClose: () => void; onExpand: () => void; onAsk?: (q: string) => void; dark?: boolean; max?: number; source?: string }) {
  const [draft, setDraft] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = box.current;
    if (b) b.scrollTop = b.scrollHeight;
  }, [lines.length, typing]);
  const lastAgent = lines.map((l) => l.who).lastIndexOf("agent");
  return (
    <div className="overflow-hidden rounded-2xl bg-white text-left" style={{ boxShadow: dark ? "0 0 0 1px rgba(255,255,255,0.15), 0 18px 40px -20px rgba(0,0,0,0.5)" : `0 0 0 1px ${LINE}, 0 14px 36px -22px rgba(60,40,10,0.35)`, animation: `ou-in 260ms ${EASE} both` }}>
      <div className="flex items-center gap-2 px-3.5 pt-2.5">
        <span className="grid size-5 place-items-center rounded-full" style={{ background: tint(18) }}><Sparkles className="size-3" style={{ color: ACCENT }} /></span>
        <span className="flex-1 text-[11.5px] font-medium" style={{ color: MUTED }}>Brightline</span>
        <button onClick={onExpand} className="rounded-full px-2 py-0.5 text-[11.5px] font-medium hover:bg-[#F6F4EF]" style={{ color: LINK }}>Open full chat ↗</button>
        <button onClick={onClose} aria-label="Close" className="grid size-6 place-items-center rounded-full hover:bg-[#F3F2F6]"><X className="size-3.5" style={{ color: MUTED }} /></button>
      </div>
      <div ref={box} className="space-y-2.5 overflow-y-auto px-3.5 pb-3 pt-2 text-[13px] leading-relaxed" style={{ maxHeight: max }}>
        {source && <Source from={source} />}
        {lines.map((l, k) =>
          l.who === "user" ? (
            <div key={k} className="flex justify-end"><div className="max-w-[85%] rounded-[18px] rounded-br-md px-3 py-1.5" style={{ background: tint(22), color: INK }}>{l.text}</div></div>
          ) : (
            <p key={k} style={{ color: INK }}><Streamed text={l.text} live={k === lastAgent} /></p>
          ),
        )}
        {typing && (
          <div className="flex items-center gap-1.5 text-[11.5px]" style={{ color: ACCENT }}>
            <Sparkles className="size-3.5" /> Thinking
            {[0, 1, 2].map((d) => <span key={d} className="size-1 rounded-full" style={{ background: ACCENT, animation: `ou-dot 1s ${d * 0.15}s infinite` }} />)}
          </div>
        )}
      </div>
      {onAsk && (
        <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { onAsk(draft.trim()); setDraft(""); } }} className="flex items-center gap-1 border-t px-2 py-1.5" style={{ borderColor: LINE }}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask a follow-up…" className="min-w-0 flex-1 bg-transparent px-1.5 text-[12.5px] outline-none placeholder:text-[#6B7280]" />
          <button type="submit" disabled={!draft.trim()} aria-label="Send" className={`grid size-7 place-items-center rounded-full  disabled:opacity-40 ${FOCUS}`} style={{ color: ON_ACCENT, background: ACCENT }}><ArrowUp className="size-3.5" /></button>
        </form>
      )}
    </div>
  );
}

/* ── the ask module: a Q&A block that belongs to the page ──────────────────
   After recovery.com's "Ask a question about this center". Not a chat: a
   tinted section with its own heading, the question kept in the field, the
   answer as plain large text under it (streamed in), and follow-up chips
   picked for that answer. A new question replaces the answer instead of
   growing a thread. "Continue in chat" hands the Q&A to the messenger. */
const FOLLOWUPS: [RegExp, string[]][] = [
  [/adhd/i, ["How long does an ADHD evaluation take?", "Is the evaluation covered by insurance?", "What happens after a diagnosis?", "Can we do it online?"]],
  [/anxious|anxiety|worr/i, ["What does anxiety therapy involve?", "How soon can my child start?", "Do you offer online sessions?", "Is my plan in network?"]],
  [/online/i, ["Which states do you serve online?", "Is online therapy covered by insurance?", "What do we need for a video visit?", "Can we switch to in person later?"]],
  [/insurance|covered|cost|plan|aetna|cigna/i, ["What does a visit cost with insurance?", "Do you offer self-pay?", "Which plans are in network?", "How do I check my benefits?"]],
  [/.*/, ["What ages do you see?", "Which conditions do you treat?", "Do you offer online therapy?", "How do I get started?"]],
];
export const followUps = (q: string) => FOLLOWUPS.find(([re]) => re.test(q))![1];

/* a box that animates its height to whatever its content measures */
function Grow({ open, children }: { open: boolean; children: React.ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);
  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div style={{ height: open ? h : 0, overflow: "hidden", transition: "height 320ms cubic-bezier(0.16, 1, 0.3, 1)" }}>
      <div ref={inner}>{open ? children : null}</div>
    </div>
  );
}

/* ── its spot: the bar's own box opens into the chat ──
   The same white box as the bar, grown into a conversation: a slim header
   (× to go back to the bar), the thread with the newest answer streaming,
   quick follow-ups under the last answer, and the bar itself at the bottom
   as the message field. It grows with the conversation, then scrolls. */
function InlineChat({ first, dark, onClose }: { first: string; dark?: boolean; onClose: () => void }) {
  const { lines, typing, send } = useThread(first);
  const [draft, setDraft] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = box.current;
    if (b) b.scrollTo({ top: b.scrollHeight, behavior: "smooth" });
  }, [lines.length, typing]);
  const ink = dark ? "white" : INK;
  const lastAgent = lines.map((l) => l.who).lastIndexOf("agent");
  const lastUser = [...lines].reverse().find((l) => l.who === "user")?.text ?? first;
  /* follow-ups wait until the newest answer has finished writing itself */
  const [doneIdx, setDoneIdx] = useState(-1);
  return (
    <>
      <div className="flex items-center gap-2 px-4 pt-3">
        <span className="grid size-6 place-items-center rounded-full" style={{ background: "#FFF0BF" }}><Sparkles className="size-3.5" style={{ color: ACCENT }} /></span>
        <span className="flex-1 text-[13px] font-medium" style={{ color: ink }}>Brightline</span>
        <button onClick={onClose} aria-label="Close the chat" className={`grid size-7 place-items-center rounded-full hover:bg-black/5 ${FOCUS}`}><X className="size-4" style={{ color: dark ? "rgba(255,255,255,0.7)" : MUTED }} /></button>
      </div>
      <Grow open>
        <div ref={box} className="max-h-[360px] space-y-3 overflow-y-auto px-4 pb-1 pt-3 text-[16px] leading-[1.6]" aria-live="polite">
          {lines.map((l, k) =>
            l.who === "user" ? (
              <div key={k} className="flex justify-end"><div className="max-w-[85%] rounded-[18px] rounded-br-md px-3.5 py-2 text-[15px]" style={{ background: dark ? "rgba(255,255,255,0.12)" : "#FFF0BF", color: ink }}>{l.text}</div></div>
            ) : (
              <p key={k} style={{ color: ink }}><Streamed text={l.text} live={k === lastAgent} onDone={k === lastAgent ? () => setDoneIdx(k) : undefined} /></p>
            ),
          )}
          {typing && (
            <div className="space-y-2 py-1">
              {[88, 64].map((w, i) => <div key={i} className="h-3 rounded-full" style={{ width: `${w}%`, background: dark ? "rgba(255,255,255,0.14)" : tint(16), animation: `ou-dot 1.2s ${i * 0.15}s infinite` }} />)}
            </div>
          )}
          {!typing && lastAgent === lines.length - 1 && doneIdx === lastAgent && (
            <div className="flex flex-wrap gap-2 pt-1" style={{ animation: `ou-in 260ms ${EASE} both` }}>
              {followUps(lastUser).slice(0, 3).map((c) => (
                <button key={c} onClick={() => send(c)} className={`rounded-full px-3.5 py-1.5 text-[13.5px] transition-colors ${FOCUS} ${dark ? "border" : "border border-[#DCD8CF] bg-[var(--chip)] hover:border-[#F2C266] hover:bg-[var(--chip-hover)]"}`} style={{ borderColor: dark ? "rgba(255,255,255,0.25)" : undefined, color: ink, ["--chip" as string]: CHIP_BG, ["--chip-hover" as string]: CHIP_HOVER }}>{c}</button>
              ))}
            </div>
          )}
        </div>
      </Grow>
      <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { send(draft.trim()); setDraft(""); } }} className="mx-2 mb-2 mt-2 flex h-[50px] items-center gap-2 rounded-xl pl-3 pr-1.5" style={{ background: dark ? "rgba(255,255,255,0.08)" : "#F8F6F1" }}>
        <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask a follow-up…" aria-label="Ask a follow-up" className={`min-w-0 flex-1 bg-transparent text-[15px] outline-none ${dark ? "placeholder:text-white/70" : "placeholder:text-[#6B7280]"}`} style={{ color: ink }} />
        <button type="submit" disabled={!draft.trim()} aria-label="Send" className={`grid size-9 shrink-0 place-items-center rounded-[10px] ${FOCUS}`} style={SEND(dark)}><ArrowUp className="size-4" strokeWidth={2.5} /></button>
      </form>
    </>
  );
}

export function AskModule({ placeholder = "Ask about care for your child…", starters, dark, onContinue, replace, panel }: { placeholder?: string; starters: string[]; dark?: boolean; onContinue: (q: string, a: string) => void; replace?: boolean; panel?: boolean }) {
  /* two ways in place:
     - below it (default): the bar stays, holding the question; the answer
       and chips open under it
     - its spot (replace): the bar's own box opens into the chat, a real
       conversation in the same place */
  /* dressed exactly as the Composer (the pill bar and its chips); only the
     interaction is the ask module's */
  const [draft, setDraft] = useState("");
  const [focus, setFocus] = useState(false);
  const [asked, setAsked] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [n, setN] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const live = !focus && !draft && !asked;
  const rolling = useRotatingPlaceholder(live);
  const words = answer ? answer.split(" ") : [];
  const done = !!answer && n >= words.length;

  /* the answer arrives after a beat, then streams a word at a time */
  useEffect(() => {
    if (!asked || answer) return;
    const id = setTimeout(() => {
      setAnswer(reply(asked));
      setN(0);
    }, 900);
    return () => clearTimeout(id);
  }, [asked, answer]);
  useEffect(() => {
    if (!answer || n >= words.length) return;
    const id = setTimeout(() => setN((k) => k + 1), 40);
    return () => clearTimeout(id);
  }, [answer, n, words.length]);
  /* keep the whole block in view while it grows (the answer, the chips, or
     the chat in its spot): whenever its height changes, scroll just enough
     to show its bottom, but never push its top under the page's sticky bars */
  useEffect(() => {
    const el = root.current;
    if (!el || !asked) return;
    const TOP = 124;
    /* one smooth follower, not a smooth scroll per word: stacked smooth
       scrolls cancel each other and the page stutters. The block's growth
       only moves a target; a frame loop eases the page toward it. If the
       visitor scrolls themselves, it lets go. */
    let target = window.scrollY;
    let raf = 0;
    let free = false;
    const tick = () => {
      const y = window.scrollY;
      const d = target - y;
      if (free || Math.abs(d) < 0.5) {
        raf = 0;
        return;
      }
      window.scrollTo(0, y + d * 0.16);
      raf = requestAnimationFrame(tick);
    };
    const fit = () => {
      if (free) return;
      /* centre the block (the bar and its answer) in the room under the
         sticky bars; once it's taller than that room, its top stays just
         under them */
      const r = el.getBoundingClientRect();
      const room = window.innerHeight - TOP;
      const want = TOP + Math.max(0, (room - r.height) / 2);
      const by = r.top - want;
      if (by <= 1) return;
      target = Math.max(target, window.scrollY + by);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const letGo = () => {
      free = true;
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("wheel", letGo, { passive: true });
    window.addEventListener("touchmove", letGo, { passive: true });
    fit();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", letGo);
      window.removeEventListener("touchmove", letGo);
    };
  }, [asked]);

  const ask = (q: string) => {
    const t = q.trim();
    if (!t) return;
    setDraft(t);
    setAsked(t);
    setAnswer(null);
    setN(0);
  };
  const clear = () => {
    setDraft("");
    setAsked(null);
    setAnswer(null);
  };
  const chips = asked && done ? followUps(asked) : starters;
  const ink = dark ? "white" : INK;
  /* its spot: once asked, the bar's own box grows to hold the answer and
     follow-ups, one card. Below it: the answer and chips sit under the bar. */
  const boxed = !!replace && !!asked;
  const frame = { background: dark ? "rgba(255,255,255,0.08)" : "white", borderColor: dark ? "rgba(255,255,255,0.22)" : "#DCD8CF" };
  const soft = !!panel && !dark;
  /* the same colour rules without the panel: everything but the background */
  const tinted = !dark;
  /* while an answer is being written there are no chips: the follow-ups
     arrive once it's complete */
  const chipRow = asked && !done ? null : (
    <div key={asked && done ? `f-${asked}` : "s"} className={`flex flex-wrap items-center gap-2 ${boxed ? "px-4 pb-4 pt-3.5" : "mt-3.5"}`} style={{ animation: asked && done ? `ou-in 260ms ${EASE} both` : undefined }}>
      {chips.map((c) => (
        <button key={c} onClick={() => ask(c)} disabled={!!asked && !done} className={`rounded-full px-4 py-2 text-[14px] transition-colors ${FOCUS} ${tinted ? "border border-transparent bg-[var(--chip)] hover:border-[var(--chip-edge)] hover:bg-[var(--chip-hover)]" : "border"}`} style={{ borderColor: dark ? "rgba(255,255,255,0.25)" : undefined, color: tinted ? inkA : ink, ["--chip" as string]: chipBg, ["--chip-hover" as string]: chipHover, ["--chip-edge" as string]: chipEdge }}>{c}</button>
      ))}
      {asked && done && (
        <button onClick={() => onContinue(asked, answer!)} className={`ml-auto rounded text-[14px] font-medium underline-offset-4 hover:underline ${FOCUS}`} style={{ color: dark ? tint(60) : inkA }}>Continue in chat ↗</button>
      )}
    </div>
  );
  if (boxed)
    return (
      <div ref={root} className="w-full">
        <div className="overflow-hidden rounded-xl border" style={frame}>
          <InlineChat first={asked!} dark={dark} onClose={clear} />
        </div>
      </div>
    );
  return (
    <div ref={root} className={panel ? "w-full rounded-[24px] p-6" : "w-full"} style={panel ? (soft ? { background: panelBg } : { background: "#FFF6D9", boxShadow: "0 0 0 1px #F7E7B0" }) : undefined}>
      {soft && <h3 className="mb-4 px-1 text-[20px] font-semibold tracking-[-0.01em]" style={{ color: inkA }}>Ask about care at Brightline</h3>}
      <div className={boxed ? "overflow-hidden rounded-xl border" : ""} style={boxed ? frame : undefined}>
        <form onSubmit={(e) => { e.preventDefault(); ask(draft); }} className={`relative flex h-[58px] items-center gap-2 rounded-xl pl-4 pr-1.5 transition-shadow ${boxed ? "" : soft ? "focus-within:shadow-[0_0_0_3px_rgba(31,42,68,0.12)]" : "border focus-within:shadow-[0_0_0_3px_rgba(249,173,45,0.25)]"}`} style={boxed ? undefined : soft ? { background: "white" } : dark ? frame : { background: "white", borderColor: barEdge }}>
          <Sparkles className="size-4 shrink-0" style={{ color: dark ? tint(55) : soft ? A : ACCENT }} />
          {/* calm on the panel: no travelling ring */}
          {!soft && <Ring show={live} color={dark ? "rgba(255,255,255,0.8)" : ACCENT} />}
          <input value={draft} onChange={(e) => setDraft(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} placeholder={live ? rolling : placeholder} aria-label="Ask Brightline a question" className={`min-w-0 flex-1 bg-transparent text-[15px] outline-none ${dark ? "placeholder:text-white/70" : "placeholder:text-[var(--hint)]"}`} style={{ color: ink, ["--hint" as string]: hint }} />
          {asked && <button type="button" onClick={clear} aria-label="Clear" className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-black/5"><X className="size-3.5" style={{ color: MUTED }} /></button>}
          <button type="submit" aria-label="Ask" className={`grid size-[46px] shrink-0 place-items-center rounded-lg transition-transform hover:scale-105 ${FOCUS}`} style={tinted ? sendStyle : SEND(dark)}><ArrowUp className="size-[21px]" strokeWidth={2.5} /></button>
        </form>

        {/* the answer area eases to its new height as lines arrive, so the
            block grows smoothly instead of stepping a line at a time */}
        <Grow open={!!asked}>
          <div className={boxed ? "mx-4 border-t pt-3.5" : "px-1 pt-4"} style={{ borderColor: dark ? "rgba(255,255,255,0.14)" : "#EFEBE2" }} aria-live="polite">
            {!answer ? (
              /* a quiet placeholder while it thinks: lines, not a spinner */
              <div className="space-y-2.5 py-1">
                {[92, 84, 58].map((w, i) => <div key={i} className="h-3 rounded-full" style={{ width: `${w}%`, background: dark ? "rgba(255,255,255,0.14)" : chipBg, animation: `ou-dot 1.2s ${i * 0.15}s infinite` }} />)}
              </div>
            ) : (
              <p className="text-[17px] leading-[1.6]" style={{ color: ink }}>{words.slice(0, n).join(" ")}</p>
            )}
          </div>
        </Grow>
        {boxed && chipRow}
      </div>
      {!boxed && chipRow}
    </div>
  );
}

/* ── the element answers itself ─────────────────────────────────────────────
   For "Your element": the answer opens inside the clicked element (a card in
   a grid, an FAQ row), in that element's own colours. Thinking lines, the
   answer streaming, then 3 follow-ups and "Continue in chat". A follow-up
   replaces the answer, as the Composer's does. */
export function InlineAnswer({ question, ink, chipBg, onClose, onContinue }: { question: string; ink: string; chipBg: string; onClose: () => void; onContinue: (q: string, a: string) => void }) {
  const [q, setQ] = useState(question);
  const [answer, setAnswer] = useState<string | null>(null);
  const [n, setN] = useState(0);
  const words = answer ? answer.split(" ") : [];
  const done = !!answer && n >= words.length;
  useEffect(() => {
    if (answer) return;
    const id = setTimeout(() => {
      setAnswer(reply(q));
      setN(0);
    }, 900);
    return () => clearTimeout(id);
  }, [q, answer]);
  useEffect(() => {
    if (!answer || n >= words.length) return;
    const id = setTimeout(() => setN((k) => k + 1), 40);
    return () => clearTimeout(id);
  }, [answer, n, words.length]);
  const ask = (t: string) => {
    setQ(t);
    setAnswer(null);
    setN(0);
  };
  return (
    <div className="normal-case" style={{ color: ink, animation: `ou-in 260ms ${EASE} both` }} aria-live="polite">
      <div className="mb-2 flex items-start gap-2">
        <Sparkles className="mt-0.5 size-3.5 shrink-0 opacity-80" />
        <div className="flex-1 text-[13px] font-medium opacity-80">{q}</div>
        <button onClick={onClose} aria-label="Close the answer" className={`grid size-6 shrink-0 place-items-center rounded-full hover:bg-black/10 ${FOCUS}`}><X className="size-3.5" /></button>
      </div>
      <Grow open>
        {!answer ? (
          <div className="space-y-2 py-1">
            {[92, 80].map((w, i) => <div key={i} className="h-2.5 rounded-full" style={{ width: `${w}%`, background: "currentColor", opacity: 0.18, animation: `ou-dot 1.2s ${i * 0.15}s infinite` }} />)}
          </div>
        ) : (
          <p className="text-[15px] leading-[1.55]">{words.slice(0, n).join(" ")}</p>
        )}
      </Grow>
      {done && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5" style={{ animation: `ou-in 260ms ${EASE} both` }}>
          {followUps(q).slice(0, 2).map((c) => (
            <button key={c} onClick={() => ask(c)} className={`rounded-full px-3 py-1 text-[12.5px] transition-opacity hover:opacity-80 ${FOCUS}`} style={{ background: chipBg, color: ink }}>{c}</button>
          ))}
          <button onClick={() => onContinue(q, answer!)} className={`ml-auto rounded text-[12.5px] font-medium underline underline-offset-4 ${FOCUS}`}>Continue in chat ↗</button>
        </div>
      )}
    </div>
  );
}
