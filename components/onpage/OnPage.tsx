"use client";

/* ── On your pages: a simplified settings proposal ──────────────────────────
   A redo of the on-page launcher settings (Bhukya's build), after the audit.
   What changed:
   - its own tab, "On your pages", instead of a section wedged between the
     main launcher's Placement and Placeholder
   - a list of launchers with a live status (found on your site or not)
   - the editor in three steps: Look · Behaviour · Add to site
   - plain names: Ask bar / Button / Your element; "Corner launcher" instead
     of "Floating launcher" (which clashed with Opens → Floating); Replace
     dropped; conversation options say what happens
   - helper text under the few settings that need it, not an ⓘ on every label
   - one save: the editor saves; no second "Save Changes"
   - the ID is type-neutral and lives in Add to site, with the code full width
   - the preview has a device switch and can be clicked to see it open */

import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { EditorV2 } from "./EditorV2";
import {
  ArrowLeftRight, ArrowUp, BookOpen, Layers, Replace, Check, ChevronDown, Info, Copy, Mic, MessageCircle, MessageSquareText, MoreHorizontal, Plus, Sparkles, X,
  PanelBottom, Crosshair, AppWindow, LayoutTemplate, RefreshCw,
} from "lucide-react";

export const INK = "#333";
export const MUTED = "#8A8A8A";
export const FAINT = "#A8A8A8";
export const LINE = "#F0F0F0";
export const ON_BORDER = "#C4A9E8";
export const ON_BG = "#F8F4FF";
export const ON_INK = "#6D33AA";
export const OFF_BORDER = "#E5E5E5";
export const ACCENT = "#5B2D9E";
const DEFAULT_ACCENT = ACCENT;

/* the composer's colours (as on /onpage/brightline): ONE colour, the accent,
   at three strengths, all derived so any accent works —
     the accent itself → send button, composer icon
     the accent's ink  → chip text, links (deriveShades' L×0.8, clamped .28–.50)
     lightest tint     → the section background;  a step stronger → the chips
   The bar is white: borderless on the panel, a light accent edge without it */
/* all of them from one accent: the messenger's, as set on the Design page */
export function colorsFor(accent: string) {
  const a = /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : "#5B2D9E";
  const rel = (L: string, C: string) => `oklch(from ${a} ${L} ${C} h)`;
  const C_INK = rel("clamp(0.28, calc(l * 0.8), 0.5)", "calc(c * 0.8)");
  /* the send arrow: white on a dark accent, the ink on a light one */
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  /* on the accent fill a light accent needs a much deeper shade than the ink
     (the ink is ~3:1 on a yellow; L 0.3 is ~7:1) */
  const SEND_ARROW = 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05) >= 4.5 ? "white" : rel("0.3", "calc(c * 0.5)");
  return {
    ACCENT: a,
    C_INK,
    C_PANEL: rel("0.972", "calc(c * 0.25)"),
    C_CHIP: rel("0.925", "calc(c * 0.5)"),
    C_CHIP_HOVER: rel("0.89", "calc(c * 0.65)"),
    C_CHIP_EDGE: rel("0.78", "calc(c * 0.55)"),
    C_BAR_EDGE: rel("0.88", "calc(c * 0.35)"),
    C_HINT: rel("0.55", "0.02"),
    /* on a dark section: the accent lifted light (deriveShades' dark-mode ink) */
    C_ON_DARK: rel("0.88", "min(c, 0.09)"),
    SEND_ARROW,
  };
}

/* the Composer's icon choices: the Design page passes in the Launcher's own
   icon set, so the two pickers are one list */
export type IconSet = { key: string; label: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>; scale: number }[];
export type Kind = "bar" | "button" | "element";
type Click = "open" | "ask" | "voice";
type Opens = "floating" | "page";
export type At = "spot" | "below" | "element" | "card";
type Convo = "continue" | "new-question" | "always-new";
type Corner = "hide" | "both" | "replace";
export type Launcher = {
  id: string;
  name: string;
  kind: Kind;
  placeholder: string;
  /* the Composer's icon (v2): which one, and whether it shows */
  icon?: string;
  showIcon?: boolean;
  suggestions: string[];
  /* where the suggestion chips line up under the bar (v2); centre if unset */
  chipAlign?: "left" | "center" | "right";
  /* Composer (v2): a soft accent-tinted panel behind the bar and its answers */
  panel?: boolean;
  /* Small card (v2): which side of the launcher it pops out on. Auto (the
     default) picks the side with room: right, else left, else below */
  cardSide?: "auto" | "right" | "left" | "top" | "bottom";
  /* Button (v2): filled with the accent, or an accent stroke */
  variant?: "fill" | "stroke";
  label: string;
  size: "s" | "m" | "l";
  full: boolean;
  dark: boolean;
  click: Click;
  message: string;
  context: boolean;
  opens: Opens;
  at: At;
  target: string;
  height: "s" | "m" | "l";
  convo: Convo;
  corner: Corner;
  pages: "all" | "some";
  rules: string[];
  status: "waiting" | "live";
  on: boolean;
};

export const rid = () => Math.random().toString(36).slice(2, 6);
export const fresh = (n: number): Launcher => ({
  id: `tars_${rid()}`,
  name: `Composer ${n}`,
  kind: "bar",
  placeholder: "Ask me anything…",
  suggestions: [],
  label: "Ask us",
  size: "m",
  full: false,
  dark: false,
  click: "open",
  message: "",
  context: true,
  opens: "floating",
  at: "spot",
  target: "",
  height: "m",
  convo: "continue",
  corner: "hide",
  pages: "all",
  rules: [],
  status: "waiting",
  on: true,
});

/* the guide, as a book beside the group's chevron */
export function OnPageGuide() {
  return (
    <a href="#" onClick={(e) => e.preventDefault()} aria-label="Read the guide" title="Read the guide" className="grid size-5 place-items-center rounded text-[#B8B8B8] transition-colors hover:text-[#6D33AA]">
      <BookOpen className="size-3.5" strokeWidth={2} />
    </a>
  );
}

export const ONPAGE_INFO = "Put the chat inside your pages: an ask bar in a hero, a button on a pricing card, help beside a form. They use this Launcher style and continue the same conversation.";

/* the Style tiles' little pictures, as prod draws them: a bar with a send
   dot, a filled pill, a dashed box. Purple when chosen, grey when not. */
export function StyleArt({ kind, on }: { kind: Kind; on: boolean }) {
  const ink = on ? ON_INK : "#C4C4CC";
  return (
    <span className="mb-0.5 grid h-7 w-12 place-items-center rounded-md border bg-white" style={{ borderColor: "#ECECEF" }}>
      {kind === "bar" && (
        <span className="flex w-9 items-center gap-1">
          <span className="h-1 flex-1 rounded-full bg-[#E4E4E7]" />
          <span className="size-1.5 rounded-full" style={{ background: ink }} />
        </span>
      )}
      {kind === "button" && <span className="h-2.5 w-7 rounded-full" style={{ background: ink }} />}
      {kind === "element" && <span className="h-3 w-8 rounded-[3px] border border-dashed" style={{ borderColor: ink }} />}
    </span>
  );
}

export const KIND: Record<Kind, { label: string; sub: string; icon: ReactNode }> = {
  bar: { label: "Composer", sub: "An ask bar", icon: <MessageSquareText className="size-4" /> },
  button: { label: "Button", sub: "One call to action", icon: <LayoutTemplate className="size-4" /> },
  element: { label: "Your element", sub: "A button you have", icon: <Crosshair className="size-4" /> },
};

/* ── small controls, as the dashboard has them ── */
/* a settings group that folds, like the Design page's own */
function Group({ title, children, hint, info }: { title: string; children: ReactNode; hint?: string; info?: string }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="border-b pb-3 last:border-b-0" style={{ borderColor: LINE }}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="group flex w-full items-center py-3 text-left">
        <span className="relative flex flex-1 items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A9A9A]">{title}</span>
          {info && (
            /* hover only, as the Design page's own ⓘ */
            <span className="group/info flex items-center" onClick={(e) => e.stopPropagation()}>
              <Info className="size-3.5 cursor-help text-[#B8B8B8]" strokeWidth={2} aria-label={info} />
              <span className="pointer-events-none absolute bottom-full left-0 z-20 mb-1.5 w-max max-w-[250px] rounded-md bg-[#333] px-2 py-1 text-[11px] font-normal normal-case leading-snug tracking-normal text-white opacity-0 shadow-md transition-opacity group-hover/info:opacity-100">{info}</span>
            </span>
          )}
        </span>
        <ChevronDown className={`size-3.5 text-[#C0C0C0] transition-transform duration-200 group-hover:text-[#8A8A8A] ${open ? "" : "-rotate-90"}`} strokeWidth={2.5} />
      </button>
      {open && (
        <div className="pb-1">
          {children}
          {hint && <p className="mt-2 text-[11px] leading-snug" style={{ color: FAINT }}>{hint}</p>}
        </div>
      )}
    </section>
  );
}
/* the tooltips' copy is prod's own (Bhukya's build), word for word */
function Tip({ text }: { text: string }) {
  return (
    <span className="group/info flex items-center">
      <Info className="size-3.5 cursor-help text-[#B8B8B8]" strokeWidth={2} aria-label={text} />
      <span className="pointer-events-none absolute bottom-full left-0 z-20 mb-1.5 w-max max-w-[250px] rounded-md bg-[#333] px-2 py-1 text-[11px] font-normal normal-case leading-snug tracking-normal text-white opacity-0 shadow-md transition-opacity group-hover/info:opacity-100">{text}</span>
    </span>
  );
}
export const Label = ({ children, info }: { children: ReactNode; info?: string }) => (
  <label className="relative mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[#555]">
    {children}
    {info && <Tip text={info} />}
  </label>
);
export const Hint = ({ children }: { children: ReactNode }) => <p className="mt-1.5 text-[11px] leading-snug" style={{ color: FAINT }}>{children}</p>;
export function Field({ value, onChange, placeholder, mono }: { value: string; onChange: (v: string) => void; placeholder?: string; mono?: boolean }) {
  return <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`h-9 w-full rounded-lg border px-3 text-[13px] outline-none placeholder:text-[#B5B5BD] focus:border-[#C9C9C9] ${mono ? "font-mono text-[12px]" : ""}`} style={{ borderColor: OFF_BORDER, color: INK }} />;
}
export function Seg<T extends string>({ value, onChange, options, compact, tint }: { value: T; onChange: (v: T) => void; options: { v: T; label: string; sub?: string }[]; compact?: boolean; tint?: boolean }) {
  const cur = options.find((o) => o.v === value);
  return (
    <div>
      {/* tint: as the Design page's Launcher / Messenger tabs, a light purple
          track with the chosen tab in white */}
      <div className="flex rounded-lg p-0.5" style={{ background: tint ? "#F8F4FF" : "#F4F4F5" }}>
        {options.map(({ v, label }) => {
          const on = value === v;
          return (
            <button key={v} onClick={() => onChange(v)} className={`${compact ? "h-7 flex-auto whitespace-nowrap px-2.5" : "h-8 flex-1"} rounded-md text-[12px] transition-colors ${tint && !on ? "hover:!text-[#4A3A5C]" : ""}`} style={{ background: on ? "white" : "transparent", color: on ? (tint ? "#6D33AA" : ON_INK) : tint ? "#7A6A8C" : MUTED, fontWeight: on ? 600 : 500, boxShadow: on ? "0 1px 2px rgba(0,0,0,0.08)" : undefined }}>
              {label}
            </button>
          );
        })}
      </div>
      {cur?.sub && <Hint>{cur.sub}</Hint>}
    </div>
  );
}
function Cards<T extends string>({ value, onChange, options, subs }: { value: T; onChange: (v: T) => void; options: { v: T; label: string; sub?: string; icon: ReactNode; tag?: string }[]; subs?: boolean }) {
  /* small tiles side by side, as the Design page's own pickers; the chosen
     one's line of explanation sits under the row (or in each tile, for Style) */
  const cur = options.find((o) => o.v === value);
  return (
    <div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map(({ v, label, sub, icon }) => {
          const on = value === v;
          return (
            <button key={v} onClick={() => onChange(v)} className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-center transition-colors ${on ? "" : "hover:border-[#D5D5D5]"}`} style={{ borderColor: on ? ON_BORDER : OFF_BORDER, background: on ? ON_BG : "white", color: on ? ON_INK : "#8A8A8A" }}>
              {icon}
              <span className={`text-[11px] leading-tight ${on ? "font-semibold" : "font-medium"}`}>{label}</span>
              {subs && sub && <span className="text-[10px] leading-tight" style={{ color: FAINT }}>{sub}</span>}
            </button>
          );
        })}
      </div>
      {!subs && cur?.sub && <Hint>{cur.sub}</Hint>}
    </div>
  );
}
/* the Design page's own small switch (RowToggle's), so these match Pop out,
   Conversation preview and the rest */
export function Toggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => set(!on)} role="switch" aria-checked={on} className={`relative h-4 w-7 shrink-0 rounded-full transition-colors ${on ? "bg-[#8B55C3]" : "bg-[#D8D8D8]"}`}>
      <span className={`absolute top-0.5 size-3 rounded-full bg-white shadow ring-1 ring-black/5 transition-all ${on ? "left-[14px]" : "left-0.5"}`} />
    </button>
  );
}
export function Row({ label, hint, info, children }: { label: string; hint?: string; info?: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5">
      <div className="min-w-0">
        <div className="relative flex items-center gap-1.5 text-[12.5px]" style={{ color: INK }}>
          {label}
          {info && (
            <span className="group/info flex items-center">
              <Info className="size-3.5 cursor-help text-[#B8B8B8]" strokeWidth={2} aria-label={info} />
              <span className="pointer-events-none absolute bottom-full left-0 z-20 mb-1.5 w-max max-w-[250px] rounded-md bg-[#333] px-2 py-1 text-[11px] leading-snug text-white opacity-0 shadow-md transition-opacity group-hover/info:opacity-100">{info}</span>
            </span>
          )}
        </div>
        {hint && <div className="text-[11px] leading-snug" style={{ color: FAINT }}>{hint}</div>}
      </div>
      {children}
    </div>
  );
}
export function Chips({ items, set }: { items: string[]; set: (v: string[]) => void }) {
  const [d, setD] = useState("");
  return (
    <div>
      <div className="flex min-h-9 flex-wrap items-center gap-1 rounded-lg border px-1.5 py-1" style={{ borderColor: OFF_BORDER }}>
        {items.map((s, i) => (
          <span key={i} className="flex items-center gap-1 rounded-md px-2 py-0.5 text-[12px]" style={{ background: ON_BG, color: ON_INK }}>
            {s}
            <button onClick={() => set(items.filter((_, k) => k !== i))} aria-label={`Remove ${s}`}><X className="size-3" /></button>
          </span>
        ))}
        {items.length < 4 && (
          <div className="flex min-w-[190px] flex-1 items-center">
            <input value={d} onChange={(e) => setD(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && d.trim()) { set([...items, d.trim()]); setD(""); } }} placeholder={items.length ? "" : "Add a suggestion"} className="h-7 min-w-0 flex-1 bg-transparent px-1.5 text-[12.5px] outline-none placeholder:text-[#B5B5BD]" />
            {/* only once there's something to add */}
            {d.trim() && <span className="shrink-0 pr-1 text-[11px] font-medium" style={{ color: ON_INK }}>Press Enter ↵</span>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── the preview: a page skeleton with the launcher in the hero ── */
export function Preview({ l, device, icons, accent }: { l: Launcher; device: "desktop" | "mobile"; icons?: IconSet; accent?: string }) {
  /* the preview wears the messenger's own accent (these shadow the defaults) */
  const { ACCENT, C_INK, C_PANEL, C_CHIP, C_CHIP_HOVER, C_CHIP_EDGE, C_BAR_EDGE, C_HINT, C_ON_DARK, SEND_ARROW } = colorsFor(accent ?? DEFAULT_ACCENT);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const go = (text?: string) => {
    setSent(text ?? (l.kind === "bar" ? null : l.click === "ask" ? l.message || "Tell me more about this." : null));
    setOpen(true);
  };
  const mobile = device === "mobile";
  const dark = l.dark && l.kind !== "element";
  const hBar = l.size === "s" ? 40 : l.size === "l" ? 56 : 48;
  /* the icons grow with the bar: 17 / 20 / 21 */
  const iconPx = l.size === "s" ? 17 : l.size === "l" ? 21 : 20;
  /* the suggestion chips follow the bar too: text, padding, height, gaps */
  const chip = l.size === "s" ? { fs: 11.5, px: 10, h: 26, gap: 4, mt: 6 } : l.size === "l" ? { fs: 13.5, px: 14, h: 34, gap: 8, mt: 10 } : { fs: 12.5, px: 12, h: 30, gap: 6, mt: 8 };
  const inline = open && l.opens === "page";
  const panelH = l.height === "s" ? 220 : l.height === "l" ? 360 : 290;
  /* Composer · Below it: no chat window. The question stays in the bar, the
     answer is plain text under it, then follow-up chips (as recovery.com) */
  const answering = inline && l.at === "below" && l.kind === "bar";
  const asked = sent ?? (l.suggestions[0] || "What can you help with?");
  const chipRow = (items: string[], onPick: (s: string) => void) => (
    <div style={{ marginTop: chip.mt, gap: chip.gap }} className={`flex flex-wrap ${l.chipAlign === "left" ? "justify-start" : l.chipAlign === "right" ? "justify-end" : "justify-center"}`}>
      {items.map((s) => (
        /* as the corner composer's chips: a light wash of the accent at rest
           (9% on white), a little more on hover (14%) with a thin accent ring,
           more on press (26%). Solid, so they read on any page */
        <button
          key={s}
          onClick={() => onPick(s)}
          className={`rounded-full border transition-colors duration-200 ease-out ${dark ? "" : "border-transparent bg-[var(--chip)] hover:border-[var(--chip-edge)] hover:bg-[var(--chip-hover)]"}`}
          style={{ ["--chip" as string]: C_CHIP, ["--chip-hover" as string]: C_CHIP_HOVER, ["--chip-edge" as string]: C_CHIP_EDGE, fontSize: chip.fs, height: chip.h, padding: `0 ${chip.px}px`, /* Fill the container: chips share each row's width; a chip that doesn't fit wraps */ flex: l.full ? "1 1 auto" : undefined, whiteSpace: "nowrap", borderColor: dark ? "rgba(255,255,255,0.25)" : undefined, color: dark ? "white" : C_INK }}
        >
          {s}
        </button>
      ))}
    </div>
  );
  const bar = (
    <div className="mx-auto" style={{ width: l.full ? "100%" : mobile ? "100%" : 420 }}>
      <div className="flex items-center gap-2 rounded-full border pl-4 pr-1.5" style={{ height: hBar, background: dark ? "rgba(255,255,255,0.08)" : "white", borderColor: dark ? "rgba(255,255,255,0.2)" : l.panel ? "transparent" : C_BAR_EDGE }}>
        {l.showIcon !== false && (() => {
          const m = icons?.find((i) => i.key === (l.icon ?? "sparkles"));
          if (!m) return <Sparkles className="shrink-0" style={{ width: iconPx, height: iconPx, color: dark ? C_ON_DARK : ACCENT }} />;
          const px = Math.round(iconPx * m.scale);
          return <m.Icon className="shrink-0" strokeWidth={1.6} style={{ width: px, height: px, color: dark ? C_ON_DARK : ACCENT }} />;
        })()}
        <span className="flex-1 truncate text-left text-[13px]" style={{ color: answering ? (dark ? "white" : INK) : dark ? "rgba(255,255,255,0.75)" : C_HINT }}>{answering ? asked : l.placeholder || "Ask me anything…"}</span>
        {answering && <button onClick={() => { setOpen(false); setSent(null); }} aria-label="Clear" className="grid size-6 shrink-0 place-items-center"><X className="size-3.5" style={{ color: dark ? "rgba(255,255,255,0.6)" : MUTED }} /></button>}
        <button onClick={() => go()} className="grid shrink-0 place-items-center rounded-full" style={{ background: ACCENT, color: SEND_ARROW, width: hBar - 10, height: hBar - 10 }}><ArrowUp style={{ width: iconPx - 2, height: iconPx - 2 }} /></button>
      </div>
      {answering ? (
        <div className="mt-3 text-left" style={{ animation: "op-up 260ms cubic-bezier(0.16,1,0.3,1) both" }}>
          <p className="px-1 text-[14px] leading-relaxed" style={{ color: dark ? "white" : INK }}>Good question. Here's a short answer, right on the page — ask a follow-up, or continue in the chat for more.</p>
          {chipRow(["Tell me more", "How much does it cost?", "How do I start?"], (s) => setSent(s))}
          <div className="mt-2 text-right text-[12px] font-medium" style={{ color: dark ? C_ON_DARK : C_INK }}>Continue in chat ↗</div>
        </div>
      ) : l.suggestions.length > 0 && chipRow(l.suggestions, (s) => go(s))}
    </div>
  );
  const button = (
    <button onClick={() => go()} className="mx-auto flex items-center justify-center gap-2 rounded-full font-medium" style={{ ...(l.variant === "stroke" ? { background: "transparent", border: `1.5px solid ${dark ? C_ON_DARK : C_INK}`, color: dark ? C_ON_DARK : C_INK } : { background: ACCENT, color: SEND_ARROW }), height: hBar, width: l.full ? "100%" : undefined, padding: l.full ? undefined : "0 22px", fontSize: l.size === "l" ? 15 : 13.5 }}>
      {l.showIcon !== false && (() => {
        /* the picked icon, sized with the button */
        const bx = l.size === "s" ? 14 : l.size === "l" ? 18 : 16;
        const m = icons?.find((i) => i.key === (l.icon ?? "sparkles"));
        if (!m) return <Sparkles className="shrink-0" style={{ width: bx, height: bx }} />;
        const px = Math.round(bx * m.scale);
        return <m.Icon className="shrink-0" strokeWidth={1.8} style={{ width: px, height: px }} />;
      })()}
      {l.label || "Ask us"}
    </button>
  );
  const element = (
    <button onClick={() => go()} className="mx-auto flex items-center gap-2 rounded-md border bg-white px-4 py-2 text-[13px]" style={{ borderColor: "#D4D4D8", color: INK }}>
      {l.label || "Is this right for my child?"}
      <span className="rounded border border-dashed px-1 text-[9.5px] font-semibold tracking-wide" style={{ borderColor: "#C4C4CC", color: FAINT }}>YOUR ELEMENT</span>
    </button>
  );
  const chat = (
    <div className="flex flex-col overflow-hidden rounded-2xl border bg-white text-left shadow-[0_18px_44px_-18px_rgba(20,10,40,0.35)]" style={{ borderColor: "#ECECEF", height: panelH }}>
      <div className="flex h-11 items-center gap-2 border-b px-3" style={{ borderColor: "#ECECEF" }}>
        <span className="grid size-7 place-items-center rounded-full text-white" style={{ background: ACCENT }}><Sparkles className="size-3.5" /></span>
        <span className="flex-1 text-[12.5px] font-semibold" style={{ color: INK }}>Brightline</span>
        <button onClick={() => { setOpen(false); setSent(null); }} aria-label="Close"><X className="size-4" style={{ color: MUTED }} /></button>
      </div>
      <div className="flex-1 space-y-2 overflow-hidden p-3 text-[12.5px]">
        {sent && <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md px-3 py-1.5" style={{ background: "#EDE4FA", color: INK }}>{sent}</div>}
        <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-[#F4F4F5] px-3 py-1.5" style={{ color: INK }}>{sent ? "Happy to help with that." : "Hi! How can I help?"}</div>
        {l.context && l.kind !== "bar" && <div className="text-center text-[10.5px]" style={{ color: FAINT }}>Page context sent · {l.name}</div>}
      </div>
      <div className="m-2 h-9 rounded-full bg-[#F4F4F5]" />
    </div>
  );
  /* section background: the bar (and its answer) in a soft panel of the accent */
  const barIn = l.panel && !dark ? (
    <div className="mx-auto rounded-3xl p-5" style={{ width: l.full ? "100%" : mobile ? "100%" : 460, background: C_PANEL }}>{bar}</div>
  ) : bar;
  const trigger = l.kind === "bar" ? barIn : l.kind === "button" ? button : element;
  /* the corner launcher: hidden while this launcher is on screen, or both */
  const corner = l.corner === "both" && !(open && l.opens === "floating");
  return (
    <div className="relative mx-auto h-full overflow-hidden rounded-2xl border bg-white transition-all" style={{ borderColor: "#ECECEF", width: mobile ? 360 : "100%" }}>
      <div className="flex items-center justify-between px-6 py-4">
        <div className="h-3.5 w-20 rounded bg-[#EEEEF1]" />
        {!mobile && <div className="flex gap-2">{[0, 1, 2].map((k) => <div key={k} className="h-2.5 w-12 rounded bg-[#EEEEF1]" />)}</div>}
      </div>
      <div className="mx-6 rounded-2xl px-6 py-8 text-center transition-colors" style={{ background: dark ? "#1E1E2E" : "transparent" }}>
        <div className="mx-auto h-4 w-1/2 rounded" style={{ background: dark ? "#34344A" : "#EEEEF1" }} />
        <div className="mx-auto mt-2.5 h-2.5 w-2/3 rounded" style={{ background: dark ? "#2C2C40" : "#F2F2F4" }} />
        <div className="mx-auto mb-6 mt-2 h-2.5 w-1/2 rounded" style={{ background: dark ? "#2C2C40" : "#F2F2F4" }} />
        {inline && l.at === "spot" ? chat : inline && l.at === "card" ? (
          /* small card: pops out beside the launcher; the launcher stays put */
          <div className="relative mx-auto w-fit">
            {trigger}
            <div className={`absolute z-10 w-[260px] text-left ${{ right: "left-full top-1/2 ml-3 -translate-y-1/2", left: "right-full top-1/2 mr-3 -translate-y-1/2", top: "bottom-full left-1/2 mb-3 -translate-x-1/2", bottom: "top-full left-1/2 mt-3 -translate-x-1/2" }[!l.cardSide || l.cardSide === "auto" ? (mobile ? "bottom" : "right") : l.cardSide]}`} style={{ animation: "op-up 260ms cubic-bezier(0.16,1,0.3,1) both" }}>{chat}</div>
          </div>
        ) : trigger}
        {inline && l.at === "below" && l.kind !== "bar" && <div className="mt-3">{chat}</div>}
      </div>
      <div className={`mx-6 mt-5 grid gap-3 ${mobile ? "grid-cols-1" : "grid-cols-3"}`}>
        {[0, 1, 2].slice(0, mobile ? 1 : 3).map((k) => <div key={k} className="h-20 rounded-xl bg-[#F4F4F6]" />)}
      </div>
      {inline && l.at === "element" && (
        <div className="mx-6 mt-4 rounded-xl border border-dashed p-2" style={{ borderColor: ON_BORDER }}>
          <div className="mb-1 font-mono text-[10.5px]" style={{ color: ON_INK }}>{l.target || "#your-element"}</div>
          {chat}
        </div>
      )}
      {open && l.opens === "floating" && <div className="absolute bottom-4 right-4 w-[300px] max-w-[calc(100%-32px)]" style={{ animation: "op-up 260ms cubic-bezier(0.16,1,0.3,1) both" }}>{chat}</div>}
      {corner && <div className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full text-white shadow-lg" style={{ background: ACCENT }}><MessageCircle className="size-5" /></div>}
    </div>
  );
}

/* ── the editor, in three steps ── */

export function Editor({ start, onSave, onClose, isNew }: { start: Launcher; onSave: (l: Launcher) => void; onClose: () => void; isNew: boolean }) {
  const [l, setL] = useState(start);
  const [lang, setLang] = useState<"html" | "react">("react");
  const [copied, setCopied] = useState(false);
  const [idCopied, setIdCopied] = useState(false);
  const set = <K extends keyof Launcher>(k: K, v: Launcher[K]) => setL((x) => ({ ...x, [k]: v }));
  const setKind = (k: Kind) => setL((x) => ({ ...x, kind: k, name: /^(Composer|Button|Your element) \d+$/.test(x.name) ? x.name.replace(/^(Composer|Button|Your element)/, KIND[k].label) : x.name }));
  const code =
    l.kind === "element"
      ? lang === "html"
        ? `<button\n  data-tars-launcher="${l.id}"${l.click === "ask" ? `\n  data-tars-message="${l.message || "Tell me about {name}"}"\n  data-tars-context='{"name": "ADHD evaluation"}'` : ""}>\n  ${l.label || "Is this right for my child?"}\n</button>`
        : `<button\n  data-tars-launcher="${l.id}"${l.click === "ask" ? `\n  data-tars-message="${l.message || "Tell me about {name}"}"\n  data-tars-context={JSON.stringify({ name: "ADHD evaluation" })}` : ""}>\n  ${l.label || "Is this right for my child?"}\n</button>`
      : lang === "html"
        ? `<div data-tars-launcher="${l.id}"></div>`
        : `<div data-tars-launcher="${l.id}" />`;
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/30 p-6" onClick={onClose}>
      <style>{`@keyframes op-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }`}</style>
      <div onClick={(e) => e.stopPropagation()} className="flex h-[min(720px,calc(100vh-48px))] w-[min(1000px,100%)] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* header: the name, as prod */}
        <div className="flex h-14 shrink-0 items-center gap-3 border-b px-5" style={{ borderColor: LINE }}>
          {/* the name, edited right in the heading */}
          {/* the name sizes itself to its text (a hidden twin sets the width),
              up to 480 wide, so it's never cut off */}
          <span className="inline-grid min-w-[80px] max-w-[480px]">
            <span aria-hidden className="invisible col-start-1 row-start-1 overflow-hidden whitespace-pre px-1.5 py-1 text-[15px] font-semibold">{(l.name || KIND[l.kind].label) + "  "}</span>
            <input value={l.name} onChange={(e) => set("name", e.target.value)} placeholder={KIND[l.kind].label} aria-label="Name" className="col-start-1 row-start-1 -ml-1.5 w-full min-w-0 rounded-md px-1.5 py-1 text-[15px] font-semibold outline-none transition-colors placeholder:text-[#B5B5BD] hover:bg-[#F6F6F7] focus:bg-[#F6F6F7]" style={{ color: INK }} />
          </span>
          {/* the ID, as prod shows it, with a copy button; type-neutral, so it
              doesn't say "composer" for a button */}
          <button onClick={() => { navigator.clipboard?.writeText(l.id); setIdCopied(true); setTimeout(() => setIdCopied(false), 1500); }} title="Copy ID" aria-label={`Copy ID ${l.id}`} className="flex shrink-0 items-center gap-1.5 rounded-md bg-[#F4F4F5] px-2 py-1 font-mono text-[12px] transition-colors hover:bg-[#ECECEF]" style={{ color: MUTED }}>
            {l.id}
            {idCopied ? <Check className="size-3.5 text-[#3C8D45]" /> : <Copy className="size-3.5" />}
          </button>
          <span className="flex-1" />
          <button onClick={onClose} aria-label="Close" className="grid size-8 place-items-center rounded-full hover:bg-[#F4F4F5]"><X className="size-4" style={{ color: MUTED }} /></button>
        </div>

        <div className="flex min-h-0 flex-1">
          {/* settings */}
          <div className="w-[340px] shrink-0 overflow-y-auto border-r px-5" style={{ borderColor: LINE }}>
            {(
              <>
                <Group title="Style">
                  <Cards subs value={l.kind} onChange={setKind} options={(Object.keys(KIND) as Kind[]).map((k) => ({ v: k, label: KIND[k].label, sub: KIND[k].sub, icon: <StyleArt kind={k} on={l.kind === k} /> }))} />
                  {l.kind === "bar" && (
                    <div className="mt-3 space-y-3">
                      <div><Label>Placeholder</Label><Field value={l.placeholder} onChange={(v) => set("placeholder", v)} /></div>
                      <div><Label info="Shown under the bar. A click sends the suggestion as the first message.">Suggestions</Label><Chips items={l.suggestions} set={(v) => set("suggestions", v)} /></div>
                    </div>
                  )}
                  {l.kind === "button" && <div className="mt-3"><Label>Label</Label><Field value={l.label} onChange={(v) => set("label", v)} /></div>}
                  {l.kind === "element" && (
                    <div className="mt-3">
                      <Label>Label</Label>
                      <Field value={l.label} onChange={(v) => set("label", v)} />
                    </div>
                  )}
                </Group>
                {l.kind === "element" ? null : (
                  <Group title="Fit">
                    <Label>Size</Label>
                    <Seg value={l.size} onChange={(v) => set("size", v)} options={[{ v: "s", label: "Small" }, { v: "m", label: "Medium" }, { v: "l", label: "Large" }]} />
                    <div className="mt-2">
                      <Row label="Fill the container" info="Off keeps it up to 420px wide."><Toggle on={l.full} set={(v) => set("full", v)} /></Row>
                      <Row label="On a dark section" info="Use when the launcher sits on a dark background."><Toggle on={l.dark} set={(v) => set("dark", v)} /></Row>
                    </div>
                  </Group>
                )}
              </>
            )}

            {(
              <>
                {l.kind !== "bar" && (
                  <Group title="On click">
                    <Cards
                      value={l.click}
                      onChange={(v) => set("click", v)}
                      options={[
                        { v: "open", label: "Open chat", sub: "The visitor starts the conversation", icon: <MessageCircle className="size-4" /> },
                        { v: "ask", label: "Ask", sub: "Opens the chat and sends your message", icon: <MessageSquareText className="size-4" /> },
                        { v: "voice", label: "Voice", sub: "Opens straight into a call", icon: <Mic className="size-4" /> },
                      ]}
                    />
                    {l.click === "ask" && (
                      <div className="mt-3">
                        <label className="relative mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[#555]">
                          Message
                          <span className="group/info flex items-center">
                            <Info className="size-3.5 cursor-help text-[#B8B8B8]" strokeWidth={2} aria-label="Use {name}-style words to fill in from your page (set in Add to your site)." />
                            <span className="pointer-events-none absolute bottom-full left-0 z-20 mb-1.5 w-max max-w-[250px] rounded-md bg-[#333] px-2 py-1 text-[11px] font-normal leading-snug text-white opacity-0 shadow-md transition-opacity group-hover/info:opacity-100">Use {"{name}"}-style words to fill in from your page (set in Add to your site).</span>
                          </span>
                        </label>
                        <Field value={l.message} onChange={(v) => set("message", v)} placeholder="I'd like to know about {name}" />
                      </div>
                    )}
                    <div className="mt-2"><Row label="Send page context" info="The page title and link go with it, so the agent knows where they are"><Toggle on={l.context} set={(v) => set("context", v)} /></Row></div>
                  </Group>
                )}
                <Group title="Opens">
                  <Seg value={l.opens} onChange={(v) => set("opens", v)} options={[{ v: "floating", label: "Floating" }, { v: "page", label: "In place" }]} />
                  {l.opens === "page" && (
                    <div className="mt-3 space-y-3">
                      <Cards
                        value={l.at}
                        onChange={(v) => set("at", v)}
                        options={[
                          { v: "spot", label: "Its spot", sub: "The chat takes the launcher's place", icon: <AppWindow className="size-4" /> },
                          { v: "below", label: "Below it", sub: "The chat opens under the launcher", icon: <PanelBottom className="size-4" /> },
                          { v: "element", label: "An element", sub: "Anywhere on the page, by its ID", icon: <Crosshair className="size-4" /> },
                        ]}
                      />
                      {l.at === "element" && <div><Label>Element ID</Label><Field mono value={l.target} onChange={(v) => set("target", v)} placeholder="#chat-slot" /></div>}
                      <div><Label>Height</Label><Seg value={l.height} onChange={(v) => set("height", v)} options={[{ v: "s", label: "Short" }, { v: "m", label: "Medium" }, { v: "l", label: "Tall" }]} /></div>
                    </div>
                  )}
                </Group>
                <Group title="Floating launcher" info="Hand-off hides the floating launcher while this one is on screen. Both keeps it. Replace removes it on these pages. Text typed in one carries over to the other.">
                  <Cards
                    value={l.corner}
                    onChange={(v) => set("corner", v)}
                    options={[
                      { v: "hide", label: "Hand-off", icon: <ArrowLeftRight className="size-4" /> },
                      { v: "both", label: "Both", icon: <Layers className="size-4" /> },
                      { v: "replace", label: "Replace", icon: <Replace className="size-4" /> },
                    ]}
                  />
                </Group>
                <Group title="Conversation" info="Continue keeps the visitor's current conversation. New if different starts a new one unless the current one was started from this launcher, which suits one launcher per product. Always new starts one on every click. Each new conversation counts toward your plan. An element's data-tars-conversation overrides this.">
                  <Cards
                    value={l.convo}
                    onChange={(v) => set("convo", v)}
                    options={[
                      { v: "continue", label: "Continue", icon: <MessageCircle className="size-4" /> },
                      { v: "new-question", label: "New if different", icon: <RefreshCw className="size-4" /> },
                      { v: "always-new", label: "Always new", icon: <Plus className="size-4" /> },
                    ]}
                  />
                </Group>
              </>
            )}

            {(
              <>
                <Group title="Pages">
                  <Seg value={l.pages} onChange={(v) => set("pages", v)} options={[{ v: "all", label: "All pages" }, { v: "some", label: "Only some" }]} />
                  {l.pages === "some" && (
                    <div className="mt-3 space-y-1.5">
                      {l.rules.map((r, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <span className="shrink-0 text-[12px]" style={{ color: MUTED }}>URL contains</span>
                          <Field mono value={r} onChange={(v) => set("rules", l.rules.map((x, k) => (k === i ? v : x)))} />
                          <button onClick={() => set("rules", l.rules.filter((_, k) => k !== i))} aria-label="Remove"><X className="size-3.5" style={{ color: MUTED }} /></button>
                        </div>
                      ))}
                      <button onClick={() => set("rules", [...l.rules, l.rules.length ? "" : "/services"])} className="flex items-center gap-1 text-[12px] font-medium" style={{ color: ON_INK }}><Plus className="size-3.5" /> Add a page</button>
                    </div>
                  )}
                </Group>
                <Group title="Add to your site" info={l.kind === "element" ? "Add the attribute to your own element. Your developer can do this in a minute." : "Leave the element empty. Tars renders inside it in its own isolated layer, so your CSS can't leak in. The Tars script you already have does the rest."}>
                  <Seg value={lang} onChange={setLang} options={[{ v: "react", label: "React" }, { v: "html", label: "HTML" }]} />
                  <div className="relative mt-2 rounded-lg border bg-[#FAFAFB] p-3" style={{ borderColor: OFF_BORDER }}>
                    <pre className="whitespace-pre-wrap break-words pr-7 font-mono text-[11.5px] leading-relaxed" style={{ color: INK }}>{code}</pre>
                    <button onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }} aria-label="Copy" className="absolute right-2 top-2 grid size-7 place-items-center rounded-md bg-white shadow-sm" style={{ color: copied ? "#3C8D45" : MUTED }}>{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}</button>
                  </div>
                </Group>
              </>
            )}
          </div>

          {/* preview */}
          <div className="flex min-w-0 flex-1 flex-col bg-[#FAFAFB] p-5">
            <div className="min-h-0 flex-1"><Preview key={JSON.stringify([l.opens, l.at, l.kind, l.click])} l={l} device="desktop" /></div>
          </div>
        </div>

        {/* footer: one save */}
        <div className="flex h-14 shrink-0 items-center justify-end gap-2 border-t px-5" style={{ borderColor: LINE }}>
          {/* as prod: the editor adds to the draft; the page's Save Changes publishes */}
          <span className="mr-1 text-[12px]" style={{ color: MUTED }}>Publishes with Save Changes</span>
          <button onClick={onClose} className="h-9 rounded-lg border px-4 text-[13px] font-medium" style={{ borderColor: OFF_BORDER, color: INK }}>Cancel</button>
          <button onClick={() => onSave(l)} className="h-9 rounded-lg px-4 text-[13px] font-medium text-white" style={{ background: ACCENT }}>{isNew ? "Add launcher" : "Save"}</button>
        </div>
      </div>
    </div>
  );
}

/* ── the tab: the list of on-page launchers ── */
function Status({ l }: { l: Launcher }) {
  if (!l.on) return <span className="text-[11px]" style={{ color: FAINT }}>Off</span>;
  return l.status === "live" ? (
    <span className="flex items-center gap-1 whitespace-nowrap text-[11px] text-[#3C8D45]"><span className="size-1.5 rounded-full bg-[#3C8D45]" /> Live · {l.pages === "all" ? "all pages" : `${l.rules.length} ${l.rules.length === 1 ? "page" : "pages"}`}</span>
  ) : (
    <span className="flex items-center gap-1 whitespace-nowrap text-[11px] text-[#9A6B12]"><span className="size-1.5 rounded-full bg-[#E0A22B]" /> Not on your site yet</span>
  );
}

export type Main = { style: "composer" | "button"; place: "left" | "center" | "right"; placeholder: string; pop: boolean; preview: boolean; auto: boolean };

/* a settings group, as the Design page draws them: a small caps title that
   folds the group */
export function DGroup({ title, badge, info, action, children }: { title: string; badge?: string; info?: string; action?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="border-b border-[#F0F0F0] pb-3 last:border-b-0">
      <div className="flex items-center gap-2 py-2.5">
        <button onClick={() => setOpen(!open)} className="flex min-w-0 flex-1 items-center gap-1.5 text-left">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A9A9A]">{title}</span>
          {info && <span title={info} className="flex"><Info className="size-3.5 cursor-help text-[#B8B8B8]" strokeWidth={2} aria-label={info} /></span>}
          {badge && <span className="rounded-full bg-[#F6F0FF] px-1.5 text-[10.5px] font-semibold text-[#6D33AA]">{badge}</span>}
        </button>
        {action}
        <button onClick={() => setOpen(!open)} aria-label={open ? "Collapse" : "Expand"}><ChevronDown className={`size-3.5 text-[#C0C0C0] transition-transform ${open ? "" : "-rotate-90"}`} strokeWidth={2.5} /></button>
      </div>
      {open && <div className="pb-1">{children}</div>}
    </section>
  );
}

/* a launcher's name, shown on hover over it in the site preview */
const Tag = ({ l }: { l: Launcher }) => (
  <span className="pointer-events-none absolute -top-2.5 left-3 whitespace-nowrap rounded-full bg-[#6D33AA] px-2 py-px text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">{l.name}</span>
);

/* ── the site, with every on-page launcher where it lives ── */
export function SitePreview({ list, main, device, onPick }: { list: Launcher[]; main: Main; device: "desktop" | "tablet" | "mobile"; onPick: (l: Launcher) => void }) {
  const on = list.filter((l) => l.on);
  const bar = on.find((l) => l.kind === "bar");
  const els = on.filter((l) => l.kind === "element");
  const btn = on.find((l) => l.kind === "button");
  /* hand-off: while the hero ask bar is in view, the corner launcher waits */
  const barRef = useRef<HTMLButtonElement>(null);
  const [barSeen, setBarSeen] = useState(true);
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarSeen(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, [bar?.id]);
  const hideCorner = on.some((l) => l.corner === "replace") || (!!bar && bar.corner === "hide" && barSeen);
  const w = device === "mobile" ? 390 : device === "tablet" ? 820 : "100%";
  const mobile = device === "mobile";
  return (
    <div className="relative mx-auto h-full overflow-y-auto overflow-x-hidden rounded-xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition-all" style={{ width: w, maxWidth: "100%" }}>
      <div className="flex items-center justify-between px-8 py-5">
        <div className="text-[17px] font-semibold" style={{ color: "#E59A1D" }}>brightline</div>
        {!mobile && <div className="flex gap-5 text-[12px]" style={{ color: "#555" }}>{["What we treat", "Pricing", "Clinicians", "About us"].map((t) => <span key={t}>{t}</span>)}</div>}
      </div>
      <div className="px-8 pb-10 pt-6 text-center">
        <div className={`mx-auto max-w-[560px] font-semibold leading-tight ${mobile ? "text-[24px]" : "text-[32px]"}`} style={{ color: "#1F2A44" }}>Mental health care for kids and teens.</div>
        <div className="mx-auto mt-3 max-w-[480px] text-[13px] leading-relaxed" style={{ color: "#5B6475" }}>Our pediatric experts deliver the support you&apos;ve been looking for.</div>
        {bar && (
          <button ref={barRef} onClick={() => onPick(bar)} className="group relative mx-auto mt-7 block w-full max-w-[440px] text-left">
            <Tag l={bar} />
            <div className="flex h-12 items-center gap-2 rounded-full border bg-white pl-4 pr-1.5 shadow-sm ring-[#C4A9E8] transition group-hover:ring-2" style={{ borderColor: "#E5E5EA" }}>
              <Sparkles className="size-4" style={{ color: ACCENT }} />
              <span className="flex-1 text-[13px]" style={{ color: "#6B6B75" }}>{bar.placeholder}</span>
              <span className="grid size-9 place-items-center rounded-full text-white" style={{ background: ACCENT }}><ArrowUp className="size-4" /></span>
            </div>
            {bar.suggestions.length > 0 && <div className="mt-2 flex flex-wrap justify-center gap-1.5">{bar.suggestions.map((x) => <span key={x} className="rounded-full border px-3 py-1 text-[12px]" style={{ borderColor: "#E5E5EA", color: INK }}>{x}</span>)}</div>}
          </button>
        )}
      </div>
      <div className="px-8 pb-6">
        <div className="mb-3 text-[14px] font-semibold" style={{ color: "#1F2A44" }}>Meet our clinicians</div>
        <div className={`grid gap-3 ${mobile ? "grid-cols-1" : "grid-cols-3"}`}>
          {["Dr. Maya Patel", "Dr. Sam Lee", "Dr. Ana Ruiz"].map((n) => (
            <div key={n} className="rounded-xl border p-3 text-left" style={{ borderColor: "#EEE" }}>
              <div className="mb-2 h-16 rounded-lg bg-[#F4F1EA]" />
              <div className="text-[12.5px] font-medium" style={{ color: INK }}>{n}</div>
              <div className="mb-2 text-[11px]" style={{ color: MUTED }}>Child psychiatry</div>
              {els.map((l) => (
                <button key={l.id} onClick={() => onPick(l)} className="group relative rounded-md border px-2.5 py-1 text-[11.5px] ring-[#C4A9E8] transition hover:ring-2" style={{ borderColor: "#D4D4D8", color: INK }}>
                  <Tag l={l} />
                  {l.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mx-8 mb-6 grid gap-3" style={{ gridTemplateColumns: mobile ? "1fr" : "1fr 1fr" }}>
        {[0, 1, 2, 3].map((k) => <div key={k} className="h-64 rounded-xl bg-[#F7F7F8]" />)}
      </div>
      {btn && (
        <div className="mx-8 mb-8 flex items-center justify-between gap-4 rounded-xl px-5 py-4" style={{ background: "#F7F4EE" }}>
          <div className="text-[13px] font-medium" style={{ color: "#1F2A44" }}>Not sure where to start?</div>
          <button onClick={() => onPick(btn)} className="group relative flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-medium text-white ring-[#C4A9E8] ring-offset-2 transition hover:ring-2" style={{ background: ACCENT }}>
            <Tag l={btn} />
            <Sparkles className="size-3.5" /> {btn.label}
          </button>
        </div>
      )}
      {/* the corner launcher, as set above (hidden while an on-page launcher
          set to "Hide while this shows" is in view) */}
      {!hideCorner && (
        <div className="sticky bottom-4 flex px-4" style={{ justifyContent: main.place === "left" ? "flex-start" : main.place === "right" ? "flex-end" : "center" }}>
          {main.style === "composer" ? (
            <div className="flex h-11 w-[300px] max-w-full items-center gap-2 rounded-full border bg-white pl-4 pr-1 shadow-lg" style={{ borderColor: "#E5E5EA" }}>
              <span className="flex-1 truncate text-[12.5px]" style={{ color: "#6B6B75" }}>{main.placeholder}</span>
              <span className="grid size-9 place-items-center rounded-full text-white" style={{ background: ACCENT }}><Mic className="size-4" /></span>
            </div>
          ) : (
            <div className="grid size-11 place-items-center rounded-full text-white shadow-lg" style={{ background: ACCENT }}><MessageCircle className="size-5" /></div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── the list of on-page launchers, with its editor. Used inside the Design
   page's Launcher tab (last group) and on /onpage. Kept in localStorage so it
   survives switching tabs. ── */
const STORE = "tars-onpage-launchers";
const SEED: Launcher[] = [
  { ...fresh(1), id: "tars_h3ro", name: "Hero ask bar", suggestions: ["My child is anxious", "ADHD evaluation", "Is this covered?"], status: "live", corner: "hide" },
  { ...fresh(2), id: "tars_q9fa", name: "“Is this a fit?” on clinicians", kind: "element", label: "Is this a fit?", click: "ask", message: "Is {name} a fit for my child?", convo: "new-question", pages: "some", rules: ["/clinicians"], status: "live", corner: "both" },
  { ...fresh(3), id: "tars_s4le", name: "Talk to sales", kind: "button", label: "Talk to us", click: "ask", message: "I'd like to talk to someone about care", status: "waiting" },
];
/* for the Design page: launchers are part of its draft, published with
   Save Changes like every other setting */
export const ONPAGE_SEED = SEED;
export function loadOnPage(): Launcher[] | null {
  try {
    const raw = localStorage.getItem(STORE);
    return raw ? (JSON.parse(raw) as Launcher[]) : null;
  } catch {
    return null;
  }
}
export function storeOnPage(list: Launcher[]) {
  try {
    localStorage.setItem(STORE, JSON.stringify(list));
  } catch {}
}

export function useOnPageList() {
  const [list, setRaw] = useState<Launcher[]>(SEED);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      /* read after mount: the server has no storage, so the first render
         must match it */
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setRaw(JSON.parse(raw));
    } catch {}
  }, []);
  const setList = (f: Launcher[] | ((xs: Launcher[]) => Launcher[])) =>
    setRaw((xs) => {
      const next = typeof f === "function" ? f(xs) : f;
      try {
        localStorage.setItem(STORE, JSON.stringify(next));
      } catch {}
      return next;
    });
  return [list, setList] as const;
}

export function OnPageList({ list, setList, onSaved, v2, icons, accent }: { list: Launcher[]; setList: (f: (xs: Launcher[]) => Launcher[]) => void; onSaved?: () => void; v2?: boolean; icons?: IconSet; accent?: string }) {
  const [editing, setEditing] = useState<{ l: Launcher; isNew: boolean } | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  /* the ⋯ menu closes on a click anywhere outside it, or on Escape */
  useEffect(() => {
    if (!menu) return;
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.("[data-onpage-menu]")) setMenu(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [menu]);
  const save = (l: Launcher) => {
    setList((xs) => (xs.some((x) => x.id === l.id) ? xs.map((x) => (x.id === l.id ? l : x)) : [...xs, l]));
    setEditing(null);
    onSaved?.();
  };
  return (
    <>
              <div className="space-y-2">
                {list.map((l) => (
                  <div key={l.id} className="relative flex items-center gap-2.5 rounded-xl border bg-white px-3 py-2.5 transition-colors hover:border-[#D5D5D5]" style={{ borderColor: OFF_BORDER, opacity: l.on ? 1 : 0.6 }}>
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ background: ON_BG, color: ON_INK }}>{KIND[l.kind].icon}</span>
                    <button onClick={() => setEditing({ l, isNew: false })} className="min-w-0 flex-1 text-left">
                      <div className="truncate text-[12.5px] font-medium">{l.name}</div>
                      <div className="mt-0.5 truncate"><Status l={l} /></div>
                    </button>
                    <Toggle on={l.on} set={(v) => setList((xs) => xs.map((x) => (x.id === l.id ? { ...x, on: v } : x)))} />
                    <div className="relative" data-onpage-menu>
                      <button onClick={() => setMenu(menu === l.id ? null : l.id)} aria-label="More" className="grid size-7 place-items-center rounded-md hover:bg-[#F4F4F5]"><MoreHorizontal className="size-4" style={{ color: MUTED }} /></button>
                      {menu === l.id && (
                        <div className="absolute right-0 top-8 z-10 w-36 rounded-lg border bg-white py-1 shadow-lg" style={{ borderColor: OFF_BORDER }}>
                          {(
                            [
                              ["Edit", () => setEditing({ l, isNew: false })],
                              ["Duplicate", () => setList((xs) => [...xs, { ...l, id: `tars_${rid()}`, name: `${l.name} copy`, status: "waiting" }])],
                              ...(v2 ? [] : [["Get code", () => setEditing({ l, isNew: false })]]),
                              ["Delete", () => setList((xs) => xs.filter((x) => x.id !== l.id))],
                            ] as [string, () => void][]
                          ).map(([t, f]) => (
                            <button key={t} onClick={() => { f(); setMenu(null); }} className="block w-full px-3 py-1.5 text-left text-[12.5px] hover:bg-[#F6F6F7]" style={{ color: t === "Delete" ? "#D93F3F" : INK }}>{t}</button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <button onClick={() => setEditing({ l: { ...fresh(list.length + 1) }, isNew: true })} className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#DCDCDC] text-[12.5px] font-medium text-[#8A8A8A] transition-colors hover:border-[#C4A9E8] hover:bg-[#F8F4FF] hover:text-[#6D33AA]"><Plus className="size-4" /> Add a launcher to your pages</button>
              </div>
      {editing && v2 && <EditorV2 icons={icons} accent={accent} start={editing.l} isNew={editing.isNew} onSave={save} onClose={() => setEditing(null)} />}
      {editing && !v2 && <Editor start={editing.l} isNew={editing.isNew} onSave={save} onClose={() => setEditing(null)} />}
    </>
  );
}

