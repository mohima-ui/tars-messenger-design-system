"use client";

/* ── On your pages · editor v2 (/design/v2 only) ────────────────────────────
   The v1 editor, simplified:
   - Opens: Floating or Element, for every style (Dec 11 review with
     Bhukya). Below it, Small card and Inline thread wait for the next
     release: they need the messenger's full UI in a small space.
   - Floating launcher: Hand-off (default) or Both. Replace is gone.
   - Conversation: Continue / Start new.
   - No Height, no Voice (back once the voice agent ships).
   - Sections are plain headings, not folding groups. */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Info, Pencil, Sparkles, AlignCenter, AlignLeft, AlignRight, AppWindow, Check, ChevronDown, GitBranch, MessageCircle, MessageSquarePlus, Copy, Crosshair, MessageSquare, PanelBottom, Plus, SquareStack, X } from "lucide-react";
import {
  ACCENT, FAINT, INK, KIND, LINE, MUTED, OFF_BORDER, ON_BG, ON_BORDER, ON_INK,
  Chips, Field, Hint, Label, Preview, Row, Seg, StyleArt, Toggle,
  type At, type IconSet, type Kind, type Launcher,
} from "./OnPage";

type Where = "floating" | At;

const WHERE: Record<Where, { label: string; sub: string; icon: ReactNode }> = {
  floating: { label: "Floating", sub: "Opens in the corner", icon: <AppWindow className="size-4" /> },
  card: { label: "Small card", sub: "Pops out beside it", icon: <MessageSquare className="size-4" /> },
  below: { label: "Below it", sub: "Answer shows under it", icon: <PanelBottom className="size-4" /> },
  spot: { label: "In its place", sub: "It turns into the chat", icon: <SquareStack className="size-4" /> },
  element: { label: "Element", sub: "In a spot you pick", icon: <Crosshair className="size-4" /> },
};
/* three each: the chat window, something next to the launcher, or a slot
   you choose. Composer drops In its place (Below it already answers on the
   page); Your element drops Below it / In its place, which reshape the
   customer's own layout */
const ALLOWED: Record<Kind, Where[]> = {
  bar: ["floating", "element"],
  button: ["floating", "element"],
  element: ["floating", "element"],
};
/* who draws it: we do (Composer, Button) or the customer does (Your element) */
const STYLE_SUB: Record<Kind, string> = { bar: "A bar where visitors type a question", button: "A button that opens the chat", element: "Connect a button already on your site" };
/* the Opens tooltip, one sentence per option shown */
const OPENS_TIP: Record<Where, string> = {
  floating: "Floating opens the messenger in the corner.",
  card: "Small card pops a small chat out beside it.",
  below: "Below it shows the answer right under it.",
  spot: "In its place turns it into the chat.",
  element: "Element opens the chat in a spot on your page, by its ID.",
};
const whereOf = (l: Launcher): Where => (l.opens === "floating" ? "floating" : l.at);

function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="border-b py-5 first:pt-4 last:border-b-0" style={{ borderColor: LINE }}>
      {title && <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#9A9A9A]">{title}</h3>}
      {children}
    </section>
  );
}

/* cards side by side, as prod draws them: icon over label; the explanation is
   the hover title */
function IconCards<T extends string>({ value, onChange, options, subs, row }: { value: T; onChange: (v: T) => void; options: { v: T; label: string; sub?: string; icon: ReactNode }[]; subs?: boolean; row?: boolean }) {
  return (
    <div role="radiogroup" className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map(({ v, label, sub, icon }) => {
        const on = v === value;
        /* row: two wide cards stay short — icon beside the label, the line under it */
        if (row)
          return (
            <button key={v} role="radio" aria-checked={on} onClick={() => onChange(v)} className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${on ? "" : "hover:border-[#D5D5D5]"}`} style={{ borderColor: on ? ON_BORDER : OFF_BORDER, background: on ? ON_BG : "white", color: on ? ON_INK : MUTED }}>
              <span className="mt-px shrink-0">{icon}</span>
              <span className="min-w-0">
                <span className={`block text-[12px] leading-tight ${on ? "font-semibold" : "font-medium"}`}>{label}</span>
                {sub && <span className="mt-0.5 block text-[10px] leading-tight" style={{ color: FAINT }}>{sub}</span>}
              </span>
            </button>
          );
        return (
          <button key={v} role="radio" aria-checked={on} title={subs ? undefined : sub} onClick={() => onChange(v)} className={`flex flex-col items-center gap-1.5 rounded-lg border px-1.5 text-center transition-colors ${subs ? "py-2.5" : "h-[60px] justify-center"} ${on ? "" : "hover:border-[#D5D5D5]"}`} style={{ borderColor: on ? ON_BORDER : OFF_BORDER, background: on ? ON_BG : "white", color: on ? ON_INK : MUTED }}>
            {icon}
            <span className={`text-[12px] leading-tight ${on ? "font-semibold" : "font-medium"}`}>{label}</span>
            {subs && sub && <span className="text-[10px] leading-tight" style={{ color: FAINT }}>{sub}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* Opens: the same cards, from WHERE */
function Choices({ value, options, onChange }: { value: Where; options: Where[]; onChange: (v: Where) => void }) {
  return <IconCards subs value={value} onChange={onChange} options={options.map((v) => ({ v, label: WHERE[v].label, sub: WHERE[v].sub, icon: WHERE[v].icon }))} />;
}

/* label on the left, a compact switch on the right — the same shape as the
   toggle rows; the chosen option's line, if any, runs full width underneath */
function SegRow<T extends string>({ label, info, w, value, onChange, options }: { label: string; info?: string; w: number; value: T; onChange: (v: T) => void; options: { v: T; label: string; sub?: string }[] }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="relative flex items-center gap-1.5 text-[12.5px]" style={{ color: INK }}>
          {label}
          {info && (
            <span className="group/info flex items-center">
              <Info className="size-3.5 cursor-help text-[#B8B8B8]" strokeWidth={2} aria-label={info} />
              <span className="pointer-events-none absolute bottom-full left-0 z-20 mb-1.5 w-max max-w-[250px] rounded-md bg-[#333] px-2 py-1 text-[11px] leading-snug text-white opacity-0 shadow-md transition-opacity group-hover/info:opacity-100">{info}</span>
            </span>
          )}
        </span>
        {/* tabs fit their words (w is kept for callers, unused) */}
        <div className="shrink-0" data-w={w}><Seg compact tint value={value} onChange={onChange} options={options.map(({ v, label }) => ({ v, label }))} /></div>
      </div>
    </div>
  );
}

type Align = "left" | "center" | "right";
const ALIGN: Record<Align, { label: string; icon: ReactNode }> = {
  left: { label: "Left", icon: <AlignLeft className="size-3.5" /> },
  center: { label: "Center", icon: <AlignCenter className="size-3.5" /> },
  right: { label: "Right", icon: <AlignRight className="size-3.5" /> },
};
/* Small card's side: a small dropdown, as the suggestions' alignment */
type Side = "auto" | "right" | "left" | "top" | "bottom";
const SIDES: Side[] = ["auto", "right", "left", "top", "bottom"];
const cap = (v: string) => v[0].toUpperCase() + v.slice(1);
/* the side as tiles: each draws the button (pill) and where its card opens */
function SideCards({ value, onChange }: { value: Side; onChange: (v: Side) => void }) {
  const pos: Record<Side, string> = {
    auto: "",
    right: "flex-row",
    left: "flex-row-reverse",
    top: "flex-col-reverse",
    bottom: "flex-col",
  };
  return (
    <div role="radiogroup" aria-label="Where the card opens" className="grid grid-cols-5 gap-1.5">
      {SIDES.map((v) => {
        const on = v === value;
        const ink = on ? ON_INK : "#B5B5BD";
        return (
          <button key={v} role="radio" aria-checked={on} onClick={() => onChange(v)} className={`flex h-[58px] flex-col items-center justify-center gap-1 rounded-lg border transition-colors ${on ? "" : "hover:border-[#D5D5D5]"}`} style={{ borderColor: on ? ON_BORDER : OFF_BORDER, background: on ? ON_BG : "white", color: on ? ON_INK : MUTED }}>
            {v === "auto" ? (
              <Sparkles className="size-4" strokeWidth={1.8} style={{ color: ink }} />
            ) : (
              <span className={`flex items-center justify-center gap-[3px] ${pos[v]}`}>
                <span className="h-[5px] w-[10px] rounded-full" style={{ background: ink }} />
                <span className="h-[9px] w-[12px] rounded-[2px] border" style={{ borderColor: ink }} />
              </span>
            )}
            <span className={`text-[11px] leading-none ${on ? "font-semibold" : "font-medium"}`}>{cap(v)}</span>
          </button>
        );
      })}
    </div>
  );
}

function SideMenu({ value, onChange }: { value: Side; onChange: (v: Side) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open} aria-label={`Alignment: ${cap(value)}`} className="flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12px] font-semibold transition-colors hover:bg-[#EDEDEF]" style={{ background: "#F4F4F5", color: ON_INK }}>
        {cap(value)}
        <ChevronDown className="size-3.5" strokeWidth={2.4} />
      </button>
      {open && (
        <div role="listbox" className="absolute right-0 top-9 z-20 w-[110px] rounded-lg border bg-white py-1 shadow-lg" style={{ borderColor: OFF_BORDER }}>
          {SIDES.map((v) => (
            <button key={v} role="option" aria-selected={v === value} onClick={() => { onChange(v); setOpen(false); }} className="flex w-full items-center px-2.5 py-1.5 text-left text-[12.5px] hover:bg-[#F6F6F7]" style={{ color: v === value ? ON_INK : INK }}>
              <span className="flex-1">{cap(v)}</span>
              {v === value && <Check className="size-3.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AlignMenu({ value, onChange }: { value: Align; onChange: (v: Align) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative -mt-1">
      <button onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open} aria-label={`Align suggestions: ${ALIGN[value].label}`} className="flex h-6 items-center gap-1 rounded-md px-1.5 text-[11.5px] transition-colors hover:bg-[#F4F4F5]" style={{ color: MUTED }}>
        {ALIGN[value].icon}
        {ALIGN[value].label}
        <ChevronDown className="size-3" strokeWidth={2.5} />
      </button>
      {open && (
        <div role="listbox" className="absolute right-0 top-7 z-20 w-32 rounded-lg border bg-white py-1 shadow-lg" style={{ borderColor: OFF_BORDER }}>
          {(Object.keys(ALIGN) as Align[]).map((v) => (
            <button key={v} role="option" aria-selected={v === value} onClick={() => { onChange(v); setOpen(false); }} className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[12.5px] hover:bg-[#F6F6F7]" style={{ color: v === value ? ON_INK : INK }}>
              {ALIGN[v].icon}
              <span className="flex-1">{ALIGN[v].label}</span>
              {v === value && <Check className="size-3.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* Pages → Only some: type a URL part straight into the field and add it with
   the button inside it (or Enter); added pages list underneath with a × */
function PageRules({ rules, set }: { rules: string[]; set: (v: string[]) => void }) {
  const [d, setD] = useState("");
  const add = () => {
    const v = d.trim();
    if (!v || rules.includes(v)) return;
    set([...rules, v]);
    setD("");
  };
  return (
    <div className="mt-3">
      <div className="flex h-9 items-center rounded-lg border pl-3 pr-1 focus-within:border-[#C9C9C9]" style={{ borderColor: OFF_BORDER }}>
        <input value={d} onChange={(e) => setD(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="/pricing or /docs/**" aria-label="Page URL contains" className="min-w-0 flex-1 bg-transparent pr-2 font-mono text-[12px] outline-none placeholder:text-[#B5B5BD]" style={{ color: INK }} />
        <button onClick={add} disabled={!d.trim()} className="flex h-7 shrink-0 items-center gap-1 rounded-md bg-[#F3EDFC] px-2.5 text-[12px] font-medium transition-colors enabled:hover:bg-[#EADFFA] disabled:opacity-50" style={{ color: ON_INK }}><Plus className="size-3.5" /> Add</button>
      </div>
      {rules.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {rules.map((r) => (
            <span key={r} className="flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[12px]" style={{ background: ON_BG, color: ON_INK }}>
              {r}
              <button onClick={() => set(rules.filter((x) => x !== r))} aria-label={`Remove ${r}`}><X className="size-3" /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* the styles' names in this editor (the shared KIND keeps /design's) */
const LABEL: Record<Kind, string> = { bar: "Ask bar", button: "Ask button", element: "Your element" };

export function EditorV2({ start, onSave, onClose, isNew, icons = [], accent }: { icons?: IconSet; accent?: string; start: Launcher; onSave: (l: Launcher) => void; onClose: () => void; isNew: boolean }) {
  /* v1 options v2 doesn't offer fall back to the nearest one */
  const [l, setL] = useState<Launcher>(() => {
    const x0 = { ...start, corner: start.corner === "replace" ? "hide" : start.corner, click: start.click === "voice" ? "open" : start.click, convo: start.convo === "new-question" ? "continue" : start.convo, name: start.name.replace(/^Composer(?= \d+$)/, "Ask bar").replace(/^Button(?= \d+$)/, "Ask button") } as Launcher;
    const x = { ...x0, target: x0.target.trim() || `#tars-slot-launcher-${x0.id.replace(/^tars_/, "")}` };
    return ALLOWED[x.kind].includes(whereOf(x)) ? x : { ...x, opens: "floating" };
  });
  const [lang, setLang] = useState<"html" | "react">("react");
  const [copied, setCopied] = useState(false);
  const [idCopied, setIdCopied] = useState(false);
  const set = <K extends keyof Launcher>(k: K, v: Launcher[K]) => setL((x) => ({ ...x, [k]: v }));
  const setKind = (k: Kind) =>
    setL((x) => ({
      ...x,
      kind: k,
      name: /^(Composer|Ask bar|Ask button|Button|Your element) \d+$/.test(x.name) ? x.name.replace(/^(Composer|Ask bar|Ask button|Button|Your element)/, LABEL[k]) : x.name,
      ...(ALLOWED[k].includes(whereOf(x)) ? {} : { opens: "floating" as const }),
    }));
  const where = whereOf(l);
  /* In an element: a unique slot ID made from the launcher's own, so it can't
     clash with anything on the customer's page; editable */
  const slotFor = (x: Launcher) => `#tars-slot-launcher-${x.id.replace(/^tars_/, "")}`;
  const setWhere = (w: Where) => setL((x) => (w === "floating" ? { ...x, opens: "floating" } : { ...x, opens: "page", at: w, target: w === "element" && !x.target.trim() ? slotFor(x) : x.target }));
  const slot = (l.target.trim() || slotFor(l)).replace(/^#/, "");
  const launcherCode =
    l.kind === "element"
      ? lang === "html"
        ? `<button\n  data-tars-launcher="${l.id}"${l.click === "ask" ? `\n  data-tars-message="${l.message || "Tell me about {name}"}"\n  data-tars-context='{"name": "ADHD evaluation"}'` : ""}>\n  ${l.label || "Is this right for my child?"}\n</button>`
        : `<button\n  data-tars-launcher="${l.id}"${l.click === "ask" ? `\n  data-tars-message="${l.message || "Tell me about {name}"}"\n  data-tars-context={JSON.stringify({ name: "ADHD evaluation" })}` : ""}>\n  ${l.label || "Is this right for my child?"}\n</button>`
      : lang === "html"
        ? `<div data-tars-launcher="${l.id}"></div>`
        : `<div data-tars-launcher="${l.id}" />`;
  /* the empty slot goes in the snippet too, where the conversation opens */
  const code =
    where === "element"
      ? `${launcherCode}\n\n${lang === "html" ? `<!-- where the conversation opens -->\n<div id="${slot}"></div>` : `{/* where the conversation opens */}\n<div id="${slot}" />`}`
      : launcherCode;
  const copy = (text: string, done: (v: boolean) => void) => {
    navigator.clipboard?.writeText(text);
    done(true);
    setTimeout(() => done(false), 1500);
  };

  /* Icon: on/off and the pick, shared by Composer (in the bar) and Button
     (before the label); the tiles sit close under their label */
  const iconPicker = (
                    <div className="pb-2">
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-[12px] font-medium text-[#555]">Icon</span>
                        <Toggle on={l.showIcon !== false} set={(v) => set("showIcon", v)} />
                      </div>
                      {(
                        /* the Launcher's own icon set, tiles drawn as its picker draws them;
                           off greys them out in place, so nothing below jumps */
                        <div role="radiogroup" aria-label="Icon" aria-disabled={l.showIcon === false} className={`grid gap-1.5 transition-opacity ${l.showIcon === false ? "pointer-events-none opacity-40" : ""}`} style={{ gridTemplateColumns: `repeat(${icons.length}, minmax(0, 1fr))` }}>
                          {icons.map(({ key, label, Icon, scale }) => {
                            const on = (l.icon ?? "sparkles") === key;
                            const px = Math.round(20 * scale);
                            return (
                              <button key={key} role="radio" aria-checked={on} disabled={l.showIcon === false} title={label} aria-label={label} onClick={() => set("icon", key)} className={`grid h-11 place-items-center rounded-lg border transition-colors ${on ? "" : "hover:border-[#D5D5D5]"}`} style={{ borderColor: on ? ON_BORDER : OFF_BORDER, background: on ? ON_BG : "white", color: on ? ON_INK : MUTED }}>
                                <Icon strokeWidth={1.2} style={{ width: px, height: px }} />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
  );

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/30 p-6" onClick={onClose}>
      <style>{`@keyframes op-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }`}</style>
      <div onClick={(e) => e.stopPropagation()} className="flex h-[min(720px,calc(100vh-48px))] w-[min(1000px,100%)] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* the name on the left (click to rename, as before); the ID and its
            copy sit on the right, beside the close */}
        <div className="flex h-14 shrink-0 items-center gap-3 border-b px-5" style={{ borderColor: LINE }}>
          <span className="inline-grid min-w-[80px] max-w-[480px]">
            <span aria-hidden className="invisible col-start-1 row-start-1 overflow-hidden whitespace-pre px-1.5 py-1 text-[15px] font-semibold">{(l.name || LABEL[l.kind]) + "  "}</span>
            <input value={l.name} onChange={(e) => set("name", e.target.value)} placeholder={LABEL[l.kind]} aria-label="Name" className="col-start-1 row-start-1 -ml-1.5 w-full min-w-0 rounded-md px-1.5 py-1 text-[15px] font-semibold outline-none transition-colors placeholder:text-[#B5B5BD] hover:bg-[#F6F6F7] focus:bg-[#F6F6F7]" style={{ color: INK }} />
          </span>
          <span className="flex-1" />
          <button onClick={() => copy(l.id, setIdCopied)} title="Copy ID" aria-label={`Copy ID ${l.id}`} className="flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[12px] transition-colors hover:bg-[#F4F4F5]" style={{ color: MUTED }}>
            {l.id}
            {idCopied ? <Check className="size-3.5 text-[#3C8D45]" /> : <Copy className="size-3.5" />}
          </button>
          <span className="h-5 w-px bg-[#E8E8EA]" aria-hidden />
          <button onClick={onClose} aria-label="Close" className="grid size-8 place-items-center rounded-full hover:bg-[#F4F4F5]"><X className="size-4" style={{ color: MUTED }} /></button>
        </div>

        <div className="flex min-h-0 flex-1">
          <div className="w-[340px] shrink-0 overflow-y-auto border-r px-5" style={{ borderColor: LINE }}>
            <Section title="Style">
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(KIND) as Kind[]).map((k) => {
                  const on = l.kind === k;
                  return (
                    <button key={k} onClick={() => setKind(k)} className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-center transition-colors ${on ? "" : "hover:border-[#D5D5D5]"}`} style={{ borderColor: on ? ON_BORDER : OFF_BORDER, background: on ? ON_BG : "white", color: on ? ON_INK : MUTED }}>
                      <StyleArt kind={k} on={on} />
                      <span className={`text-[11px] leading-tight ${on ? "font-semibold" : "font-medium"}`}>{LABEL[k]}</span>
                      <span className="text-[10px] leading-tight" style={{ color: FAINT }}>{STYLE_SUB[k]}</span>
                    </button>
                  );
                })}
              </div>
            </Section>

            {/* what's in it, in the order the bar reads: icon, text, then the chips under it */}
            <Section title="Content">
              <div className="space-y-3">
                {l.kind === "bar" ? (
                  <>
                    {iconPicker}
                    <div><Label>Placeholder</Label><Field value={l.placeholder} onChange={(v) => set("placeholder", v)} /></div>
                    <div>
                      {/* alignment is a small dropdown at the label's right, not a row of its own */}
                      <div className="flex items-start justify-between">
                        <Label info="Up to 4, shown under the bar. A click sends it as the first message.">Suggestions</Label>
                        {/* filling the container, the chips span the row, so there's nothing to align */}
                        {!l.full && <AlignMenu value={l.chipAlign ?? "center"} onChange={(v) => set("chipAlign", v)} />}
                      </div>
                      <Chips items={l.suggestions} set={(v) => set("suggestions", v)} />
                    </div>
                  </>
                ) : (
                  <>
                    {/* Button: how it's drawn first, then what's on it */}
                    {l.kind === "button" && <SegRow label="Style" w={190} value={l.variant ?? "fill"} onChange={(v) => set("variant", v)} options={[{ v: "fill", label: "Filled" }, { v: "stroke", label: "Stroke" }]} />}
                    {l.kind === "button" && iconPicker}
                    <div><Label>Label</Label><Field value={l.label} onChange={(v) => set("label", v)} /></div>
                  </>
                )}
              </div>
            </Section>

            {l.kind !== "element" && (
              <Section title="Fit">
                <SegRow label="Size" w={190} value={l.size} onChange={(v) => set("size", v)} options={[{ v: "s", label: "Small" }, { v: "m", label: "Medium" }, { v: "l", label: "Large" }]} />
                {/* Button: a toggle for a dark page */}
                {l.kind === "button" && (
                  <>
                    <div className="mt-2">
                      <Row label="On a dark background"><Toggle on={!!l.dark} set={(v) => set("dark", v)} /></Row>
                    </div>
                  </>
                )}
                {/* Composer: the two looks are one choice (they never combine):
                    none, our soft accent panel, or the page is dark */}
                {l.kind === "bar" && <div className="mt-3">
                  <SegRow
                    label="Background"
                    w={190}
                    value={l.dark ? "dark" : l.panel && l.kind === "bar" ? "section" : "none"}
                    onChange={(v) => setL((x) => ({ ...x, panel: v === "section", dark: v === "dark" }))}
                    options={[
                      { v: "none", label: "None" },
                      { v: "section", label: "Section" },
                      { v: "dark", label: "Dark" },
                    ]}
                  />
                </div>}
                <div className="mt-2">
                  <Row label="Fill the container" info="Off keeps it up to 420px wide."><Toggle on={l.full} set={(v) => set("full", v)} /></Row>
                </div>
              </Section>
            )}

            {l.kind !== "bar" && (
              <Section title="On click">
                <SegRow label="Action" w={190} value={l.click} onChange={(v) => set("click", v)} options={[{ v: "open", label: "Open chat" }, { v: "ask", label: "Ask" }]} />
                {l.click === "ask" && (
                  <div className="mt-3">
                    <Label info="Sent for the visitor as their first message when they click. {name} is filled in from the element it sits on.">Message</Label>
                    <Field value={l.message} onChange={(v) => set("message", v)} placeholder="I'd like to know about {name}" />
                  </div>
                )}
                <div className="mt-2"><Row label="Send page context"><Toggle on={l.context} set={(v) => set("context", v)} /></Row></div>
              </Section>
            )}

            <Section>
              <SegRow label="Opens" info={ALLOWED[l.kind].map((v) => OPENS_TIP[v]).join(" ")} w={190} value={where} onChange={setWhere} options={ALLOWED[l.kind].map((v) => ({ v, label: WHERE[v].label, sub: WHERE[v].sub }))} />
              {where === "card" && (
                <div className="mt-3">
                  <SideCards value={l.cardSide ?? "auto"} onChange={(v) => set("cardSide", v)} />
                </div>
              )}
              {where === "element" && (
                <div className="mt-3">
                  <Label info="A unique ID for this launcher, so it can't clash with anything on your page. Paste the empty element from the snippet below where the conversation should open.">Element ID</Label>
                  <Field mono value={l.target} onChange={(v) => set("target", v)} placeholder={slotFor(l)} />
                </div>
              )}
            </Section>

            <Section>
              <SegRow label="Floating launcher" info="Hand-off hides the corner launcher while this one is on screen, and brings it back once it scrolls away. Both keeps the corner launcher on screen too." w={190} value={l.corner === "both" ? "both" : "hide"} onChange={(v) => set("corner", v)} options={[{ v: "hide", label: "Hand-off" }, { v: "both", label: "Both" }]} />
            </Section>

            <Section>
              <SegRow label="Conversation" info="Continue picks up the visitor's current conversation. Start new begins a fresh one on every click, and each new conversation counts toward your plan." w={190} value={l.convo} onChange={(v) => set("convo", v)} options={[{ v: "continue", label: "Continue", sub: "Same conversation" }, { v: "always-new", label: "Start new", sub: "New every time" }]} />
            </Section>

            <Section>
              <SegRow label="Pages" w={190} value={l.pages} onChange={(v) => set("pages", v)} options={[{ v: "all", label: "All pages" }, { v: "some", label: "Only some" }]} />
              {l.pages === "some" && <PageRules rules={l.rules} set={(v) => set("rules", v)} />}
            </Section>

            <Section>
              <SegRow label="Add to your site" info={l.kind === "element" ? "Add the attribute to your own element." : "Put this empty element where it should appear. The Tars script you already have does the rest."} w={190} value={lang} onChange={setLang} options={[{ v: "react", label: "React" }, { v: "html", label: "HTML" }]} />
              <div className="relative mt-2 rounded-lg border bg-[#FAFAFB] p-3" style={{ borderColor: OFF_BORDER }}>
                <pre className="whitespace-pre-wrap break-words pr-7 font-mono text-[11.5px] leading-relaxed" style={{ color: INK }}>{code}</pre>
                <button onClick={() => copy(code, setCopied)} aria-label="Copy code" className="absolute right-2 top-2 grid size-7 place-items-center rounded-md bg-white shadow-sm" style={{ color: copied ? "#3C8D45" : MUTED }}>{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}</button>
              </div>
            </Section>
          </div>

          <div className="flex min-w-0 flex-1 flex-col bg-[#FAFAFB] p-5">
            <div className="min-h-0 flex-1"><Preview key={JSON.stringify([l.opens, l.at, l.kind, l.click])} l={l} device="desktop" icons={icons} accent={accent} /></div>
          </div>
        </div>

        <div className="flex h-14 shrink-0 items-center justify-end gap-2 border-t px-5" style={{ borderColor: LINE }}>
          <span className="mr-1 text-[12px]" style={{ color: MUTED }}>Publishes with Save Changes</span>
          <button onClick={onClose} className="h-9 rounded-lg border px-4 text-[13px] font-medium" style={{ borderColor: OFF_BORDER, color: INK }}>Cancel</button>
          <button onClick={() => onSave(l)} className="h-9 rounded-lg px-4 text-[13px] font-medium text-white" style={{ background: ACCENT }}>{isNew ? "Add launcher" : "Save"}</button>
        </div>
      </div>
    </div>
  );
}
