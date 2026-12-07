"use client";

/* ── STATES BOARD — Show all × visitor states ─────────────────────────────
   Bhukya's review (Dec 2026): "check the view of the show all variation on
   different state of conversations (recent, open, …) and how it would
   coexist with the suggestions."

   In /design today, Show all only ever appears in First conversation and
   Unsent draft. Recent, Open and Unread swap the suggestion row out for the
   recall card, so the variant had no answer for them. This board is that
   answer: every state as a live launcher — rest, hover to open, the expand
   icon to show all and fold back, and every press says where it lands
   (the messenger itself is not drawn here).

     folded    one drifting line + expand icon, under the card
     expanded  every suggestion wrapped; the card folds to one line

   Zion's six launcher buttons (Give stays messenger-only), so
   the set is long enough for Show all to have something to show. Values are
   copied from app/design/page.tsx rather than imported — that file is a
   route. If this ships, ExpandingChipRow takes a `recall` slot instead. ─── */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MutableRefObject, ReactNode } from "react";
import {
  ArrowRight,
  ArrowUp,
  CornerDownLeft,
  Maximize2,
  Mic,
  Minimize2,
  MessageCircle,
} from "lucide-react";

/* Zion, as /zion runs it. */
const ACCENT = "#E66F2E";
const HUE = 48; // OKLCH hue of the accent
const CHIP_FILL = `oklch(0.93 0.03 ${HUE})`; // deriveShades().soft
const CHIP_INK = `oklch(0.45 0.13 ${HUE})`; // deriveShades().ink
const ACCENT_INK = `oklch(0.52 0.15 ${HUE})`; // readableOn(accent, surface)

const N = {
  surface: "#FFFFFF",
  line: "#E9EAEA",
  ink: "#16181D",
  secondary: "#6B7280",
  hint: "#9CA3AF",
};
const SHADOW =
  "0 18px 50px -12px rgba(15,17,26,0.26), 0 2px 6px rgba(15,17,26,0.06)";

const PROMPTS = [
  "👋 Plan my visit",
  "🕐 Service times & locations",
  "▶️ Watch sermons",
  "🤝 Get involved / Life Groups",
  "📅 Upcoming events",
  "💬 Message the Zion Team",
];

/* ── States ─────────────────────────────────────────────────────────── */

type Recall = {
  label: string;
  meta: string;
  ask?: string;
  reply: string;
  unread?: number;
};

type State = {
  id: string;
  name: string;
  when: string;
  rest: string;
  field: ReactNode;
  recall?: Recall;
  draft?: boolean;
  /* what pressing the field / mic does */
  press: string;
  notes: string[];
};

const placeholder = (t: string) => <span style={{ color: N.hint }}>{t}</span>;

const STATES: State[] = [
  {
    id: "first",
    name: "First conversation",
    when: "No thread, or the last one closed itself after 7 days",
    rest: "Placeholder cycles the suggestions",
    field: placeholder("Ask me anything…"),
    press: "Field and mic open the messenger (mic starts listening there)",
    notes: [
      "The only state where Show all already works in /design today.",
      "Folded: one line drifting at reading pace, paused on hover. The expand icon sits top-right.",
    ],
  },
  {
    id: "recent",
    name: "Recent conversation",
    when: "Within 24 hours",
    rest: "Their last exchange, typed once and held",
    recall: {
      label: "Your last message",
      meta: "10:24 AM",
      ask: "🕐 Service times & locations",
      reply:
        "Sunday services are at 9:00 and 11:30 AM at all three campuses — Landover, Woodbridge and Fort Washington. Want directions to the closest one?",
    },
    field: (
      <span className="flex min-w-0 items-baseline gap-1 whitespace-nowrap">
        <span className="truncate" style={{ color: N.hint }}>
          Continue your conversation
        </span>
        <span style={{ color: N.hint }}>or</span>
        <span
          className="font-medium underline underline-offset-2"
          style={{ color: ACCENT_INK }}
        >
          start new
        </span>
      </span>
    ),
    press: "Field / mic open the thread; a chip starts a new conversation",
    notes: [
      "Today the card replaces the suggestions. A visitor coming back has no way to ask something new except \"start new\".",
      "Proposed: the card stays and the chip row sits under it. A chip is a new question, so it opens a new conversation (as it does today in First). The thread stays in history.",
    ],
  },
  {
    id: "open",
    name: "Open conversation",
    when: "24 hours to 7 days, not closed",
    rest: "Last exchange, cycling question then reply",
    recall: {
      label: "Your last message",
      meta: "Tue",
      ask: "🤝 Get involved / Life Groups",
      reply:
        "Life Groups meet weekly across all three campuses, in person and online. Would you like to see the groups near you, or the next sign-up date?",
    },
    field: placeholder("Ask me anything…"),
    press: "Field and mic open a fresh conversation, with the old one offered as a card",
    notes: [
      "Same layout as Recent; only the field differs. Open lands on a fresh conversation, so the chips are a natural fit.",
      "The card is the easiest way back into the old thread, so it stays above the chips.",
    ],
  },
  {
    id: "unread",
    name: "Unread message",
    when: "The agent wrote after they left (beats the clock)",
    rest: "\"You have 2 new messages\" + buzzing badge",
    recall: {
      label: "2 new messages",
      meta: "2m ago",
      reply:
        "One more thing while you were away — Life Groups sign-up closes this Friday. Want me to save you a spot in the Woodbridge Thursday group?",
      unread: 2,
    },
    field: placeholder("Ask me anything…"),
    press: "Field and mic open on the unread messages",
    notes: [
      "The message is why the launcher grew, so it keeps two lines when folded. Chips come after it, never before.",
      "Expanded, the card folds to one line but keeps the count. The unread is only cleared when they open it, not by expanding.",
    ],
  },
  {
    id: "draft",
    name: "Unsent draft",
    when: "They typed and closed without sending",
    rest: "Their own words, back in the field",
    draft: true,
    field: (
      <span className="flex items-center gap-2.5" style={{ color: N.ink }}>
        <span className="size-1.5 rounded-full" style={{ background: ACCENT }} />
        Is there childcare during the 11:30
      </span>
    ),
    press: "Field opens the messenger with the draft intact",
    notes: [
      "No card. The draft is already in the field, as in /design today.",
      "Choosing a chip sends the chip, and the draft is kept for next time. Open question: should a chip overwrite the draft instead? (see the list below)",
    ],
  },
];

/* ── Pieces ─────────────────────────────────────────────────────────── */

type Say = (msg: string) => void;

function Chip({ p, onPick }: { p: string; onPick?: (p: string) => void }) {
  return (
    <button
      type="button"
      tabIndex={onPick ? 0 : -1}
      onClick={() => onPick?.(p)}
      className="shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[14px] transition-shadow duration-200 hover:shadow-[inset_0_0_0_1.5px_var(--stroke)]"
      style={{ background: CHIP_FILL, color: CHIP_INK, ["--stroke" as string]: `oklch(0.78 0.09 ${HUE})` }}
    >
      {p}
    </button>
  );
}

function ToggleIcon({ expanded, onClick }: { expanded: boolean; onClick: () => void }) {
  return (
    <div className="flex h-[37px] items-center">
      <button
        type="button"
        aria-label={expanded ? "Show fewer" : `Show all ${PROMPTS.length}`}
        aria-expanded={expanded}
        onClick={onClick}
        className="grid size-7 shrink-0 place-items-center rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.14),0_0_0_1px_rgba(0,0,0,0.06)] transition-transform duration-200 ease-out hover:scale-110"
        style={{ color: N.secondary }}
      >
        {expanded ? (
          <Minimize2 className="size-3.5" strokeWidth={2.2} />
        ) : (
          <Maximize2 className="size-3.5" strokeWidth={2.2} />
        )}
      </button>
    </div>
  );
}

const fadeRight = "linear-gradient(90deg, #000 calc(100% - 32px), transparent)";

function ChipRow({
  expanded,
  rule,
  onToggle,
  onPick,
}: {
  expanded: boolean;
  /* The line between the suggestions and the field. Not in First. */
  rule: boolean;
  onToggle: () => void;
  onPick: (p: string) => void;
}) {
  return (
    <div className="flex items-start gap-2 px-3 pb-3 pt-3" style={{ borderBottom: rule ? `1px solid ${N.line}` : undefined }}>
      {expanded ? (
        <div className="flex min-w-0 flex-1 flex-wrap gap-2">
          {PROMPTS.map((p, i) => (
            <span
              key={p}
              className="board-chip-in"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <Chip p={p} onPick={onPick} />
            </span>
          ))}
        </div>
      ) : (
        /* Folded: the line drifts left at reading pace, paused on hover. */
        <div className="group/drift min-w-0 flex-1 overflow-hidden" style={{ maskImage: fadeRight }}>
          <div className="board-drift flex w-max group-hover/drift:[animation-play-state:paused] group-focus-within/drift:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 gap-2 pr-2" aria-hidden={copy === 1 || undefined}>
                {PROMPTS.map((p) => (
                  <Chip key={p} p={p} onPick={onPick} />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
      <ToggleIcon expanded={expanded} onClick={onToggle} />
    </div>
  );
}

function RecallCard({ r, compact, onOpen }: { r: Recall; compact: boolean; onOpen: () => void }) {
  if (compact) {
    /* One line: what kind, what was said, when — enough to tap back in. */
    return (
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center gap-2.5 px-5 py-3 text-left transition-colors hover:bg-[#FAFAFA]"
      >
        {r.unread ? (
          <span
            className="grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-semibold text-white"
            style={{ background: ACCENT }}
          >
            {r.unread}
          </span>
        ) : (
          <CornerDownLeft className="size-3.5 shrink-0" style={{ color: ACCENT_INK }} strokeWidth={2.2} />
        )}
        <span className="min-w-0 flex-1 truncate text-[14px]" style={{ color: N.ink }}>
          {r.unread ? r.reply : r.ask}
        </span>
        <span className="shrink-0 text-[11px]" style={{ color: ACCENT_INK }}>
          {r.unread ? "New" : "Continue"} · {r.meta}
        </span>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full flex-col gap-2 px-5 pb-4 pt-4 text-left transition-colors hover:bg-[#FAFAFA]"
    >
      <span className="flex w-full items-center gap-2">
        {r.unread && (
          <span className="grid size-5 place-items-center rounded-full" style={{ background: ACCENT }}>
            <MessageCircle className="size-3 text-white" strokeWidth={2.2} />
          </span>
        )}
        <span
          className="flex-1 text-[10px] font-semibold uppercase tracking-[0.08em]"
          style={{ color: ACCENT_INK }}
        >
          {r.label}
        </span>
        <span className="text-[10px]" style={{ color: ACCENT_INK }}>
          {r.meta}
        </span>
      </span>
      {r.ask && (
        <span className="border-l-2 pl-3 text-[14px]" style={{ borderColor: ACCENT, color: N.hint }}>
          {r.ask}
        </span>
      )}
      <span className="line-clamp-2 text-[15px] leading-snug" style={{ color: N.ink }}>
        {r.reply}
      </span>
    </button>
  );
}

/* ── What each press does, per state. The messenger isn't drawn on this
   board, so a press says where it would land instead. ─────────────────── */

const LANDS: Record<string, { field: string; card?: string }> = {
  first: { field: "Opens the messenger on a new conversation" },
  recent: {
    field: "Opens the messenger on the recent thread",
    card: "Opens the recent thread, scrolled to the latest turn",
  },
  open: {
    field: "Opens a fresh conversation, with the old one offered as a card",
    card: "Opens the old conversation",
  },
  unread: {
    field: "Opens the messenger on the 2 unread messages",
    card: "Opens the messenger on the 2 unread messages",
  },
  draft: { field: "Opens the messenger with the draft intact" },
};

/* At rest, what the pill says (HANDOFF §5). */
function useRestLine(s: State) {
  const lines =
    s.id === "first"
      ? PROMPTS
      : s.id === "open" && s.recall
        ? [s.recall.ask ?? "", s.recall.reply]
        : [];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (lines.length < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % lines.length), 2600);
    return () => clearInterval(t);
  }, [lines.length]);
  if (s.id === "first") return { text: lines[i], hint: true };
  if (s.id === "open") return { text: lines[i], hint: false };
  if (s.id === "recent") return { text: s.recall?.reply ?? "", hint: false };
  if (s.id === "unread") return { text: "You have 2 new messages", hint: false };
  return { text: "Is there childcare during the 11:30", hint: false };
}

function RestDisc({ s }: { s: State }) {
  const inner =
    s.id === "first" ? (
      <Mic className="size-5" strokeWidth={2} />
    ) : s.id === "draft" ? (
      <ArrowUp className="size-5" strokeWidth={2.2} />
    ) : (
      <MessageCircle className="size-5" strokeWidth={2} />
    );
  return (
    <span
      className={`relative grid size-11 shrink-0 place-items-center rounded-full text-white ${s.id === "unread" ? "board-buzz" : ""}`}
      style={{ background: ACCENT }}
    >
      {inner}
      {(s.id === "recent" || s.id === "open") && (
        <span className="absolute right-[11px] top-[11px] size-2 rounded-full bg-white ring-2" style={{ ["--tw-ring-color" as string]: ACCENT }} />
      )}
      {s.id === "unread" && (
        <span
          className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-white text-[9px] font-semibold"
          style={{ color: ACCENT, boxShadow: `0 0 0 1.5px ${ACCENT}` }}
        >
          2
        </span>
      )}
    </span>
  );
}

/* ── The live launcher ──────────────────────────────────────────────── */

function LiveLauncher({
  s,
  pinned,
  startExpanded,
  say,
  closeRef,
}: {
  s: State;
  pinned: boolean;
  startExpanded: boolean;
  say: Say;
  /* Set here for the stage: leaving the stage always closes, held or not. */
  closeRef: MutableRefObject<(() => void) | null>;
}) {
  const [hover, setHover] = useState(false);
  const open = pinned || hover;
  const [expanded, setExpanded] = useState(startExpanded);
  const leave = useRef<ReturnType<typeof setTimeout> | null>(null);
  /* Folding shrinks the pane, so the pointer that pressed the icon ends up
     outside it. Held, a leave doesn't close; leaving the stage does, and so
     does leaving again after coming back in. */
  const hold = useRef(false);
  useEffect(() => {
    closeRef.current = () => {
      hold.current = false;
      if (leave.current) clearTimeout(leave.current);
      setHover(false);
    };
  }, [closeRef]);
  const rest = useRestLine(s);

  /* Closing, or changing the opening rule, puts the row back where it starts. */
  const [seen, setSeen] = useState({ open, startExpanded });
  if (seen.open !== open || seen.startExpanded !== startExpanded) {
    setSeen({ open, startExpanded });
    if (!open || seen.startExpanded !== startExpanded) setExpanded(startExpanded);
  }

  /* The pane's height follows its content, and the change is what animates. */
  const bodyRef = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const read = () => setH(el.offsetHeight);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const r = s.recall;
  const lands = LANDS[s.id];
  const pick = (p: string) =>
    say(
      s.id === "draft"
        ? `Sends “${p}” in a new conversation — the draft is kept for next time`
        : s.recall
          ? `New conversation: “${p}” — the old thread stays in history`
          : `Opens the messenger and asks “${p}”`,
    );

  return (
    <div
      onMouseEnter={() => {
        if (leave.current) clearTimeout(leave.current);
        hold.current = false;
        setHover(true);
      }}
      onMouseLeave={() => {
        if (hold.current) return;
        leave.current = setTimeout(() => setHover(false), 250);
      }}
      className="overflow-hidden"
      style={{
        width: open ? 600 : 340,
        borderRadius: 32,
        background: N.surface,
        boxShadow: `${SHADOW}, 0 0 0 1px rgba(0,0,0,0.04)`,
        transition: "width 360ms cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      <div
        style={{
          height: open ? h : 0,
          opacity: open ? 1 : 0,
          transition: "height 360ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease-out",
        }}
      >
        <div ref={bodyRef} className="w-[600px]">
          {r && (
            <RecallCard
              r={r}
              compact={expanded}
              onOpen={() => say(lands.card ?? lands.field)}
            />
          )}
          <ChipRow
            expanded={expanded}
            rule={s.id !== "first"}
            onToggle={() => {
              if (expanded) hold.current = true;
              setExpanded((v) => !v);
            }}
            onPick={pick}
          />
        </div>
      </div>

      {/* the field row */}
      <div className="flex h-16 items-center gap-3 py-2 pl-5 pr-2 text-[15px]">
        {open ? (
          <div
            role="button"
            tabIndex={0}
            onClick={() => say(lands.field)}
            onKeyDown={(e) => e.key === "Enter" && say(lands.field)}
            className="min-w-0 flex-1 cursor-text"
          >
            {s.id === "recent" ? (
              <span className="flex min-w-0 items-baseline gap-1 whitespace-nowrap">
                <span className="truncate" style={{ color: N.hint }}>
                  Continue your conversation
                </span>
                <span style={{ color: N.hint }}>or</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    say("Opens a new conversation — the old thread stays in history");
                  }}
                  className="font-medium underline underline-offset-2"
                  style={{ color: ACCENT_INK }}
                >
                  start new
                </button>
              </span>
            ) : (
              s.field
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setHover(true)}
            className="min-w-0 flex-1 truncate text-left"
            style={{ color: rest.hint ? N.hint : N.ink }}
          >
            <span key={rest.text} className="board-fade-in">
              {rest.text}
            </span>
          </button>
        )}
        {open ? (
          <button
            type="button"
            aria-label={s.draft ? "Send" : "Speak"}
            onClick={() =>
              say(
                s.draft
                  ? "Sends the draft"
                  : `${lands.field}, and starts listening`,
              )
            }
            className="grid size-11 shrink-0 place-items-center rounded-full text-white transition-transform hover:scale-105"
            style={{ background: ACCENT }}
          >
            {s.draft ? <ArrowUp className="size-5" strokeWidth={2.2} /> : <Mic className="size-5" strokeWidth={2} />}
          </button>
        ) : (
          <RestDisc s={s} />
        )}
      </div>
    </div>
  );
}

/* One row's stage: a slice of page, the launcher at its foot, and a line
   that says where the last press would have landed. */
function Stage({ s, pinned, startExpanded }: { s: State; pinned: boolean; startExpanded: boolean }) {
  const [msg, setMsg] = useState<{ text: string; n: number } | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3200);
    return () => clearTimeout(t);
  }, [msg]);
  const say: Say = (text) => setMsg((m) => ({ text, n: (m?.n ?? 0) + 1 }));
  const closeRef = useRef<(() => void) | null>(null);

  return (
    <div
      onMouseLeave={() => closeRef.current?.()}
      className="relative flex h-[440px] w-[720px] flex-col items-center justify-end overflow-hidden rounded-3xl bg-[linear-gradient(180deg,#FBFBFC,#EFEFF2)] px-5 pb-8"
    >
      {/* page skeleton, so the launcher reads as sitting on a site */}
      <div className="pointer-events-none absolute inset-x-8 top-8 flex flex-col gap-3 opacity-70">
        <div className="h-3 w-32 rounded bg-[#E6E6EA]" />
        <div className="h-2 w-64 rounded bg-[#ECECEF]" />
        <div className="mt-3 grid grid-cols-3 gap-3">
          {[0, 1, 2].map((k) => (
            <div key={k} className="h-16 rounded-xl bg-[#ECECEF]" />
          ))}
        </div>
      </div>

      {msg && (
        <div
          key={msg.n}
          className="board-toast absolute left-1/2 top-5 z-10 flex max-w-[560px] -translate-x-1/2 items-center gap-2 rounded-full bg-[#16181D] px-4 py-2 text-[13px] text-white shadow-lg"
        >
          <ArrowRight className="size-3.5 shrink-0 opacity-70" strokeWidth={2.2} />
          <span>{msg.text}</span>
        </div>
      )}

      <div className="relative">
        <LiveLauncher s={s} pinned={pinned} startExpanded={startExpanded} say={say} closeRef={closeRef} />
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { v: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-[#ECECEF] p-1">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          className="rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors"
          style={
            value === o.v
              ? { background: "#fff", color: N.ink, boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }
              : { color: "#777" }
          }
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────────────── */

export default function StatesBoard() {
  const [view, setView] = useState<"hover" | "open">("hover");
  const [opensAs, setOpensAs] = useState<"default" | "expanded" | "folded">("default");

  return (
    <main className="min-h-screen bg-[#F6F6F7] px-10 py-10 text-[#16181D]">
      <style>{`
        @keyframes board-drift { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        .board-drift { animation: board-drift 44s linear infinite; }
        @keyframes board-chip-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
        .board-chip-in { animation: board-chip-in 260ms cubic-bezier(0.16, 1, 0.3, 1) both; }
        @keyframes board-fade-in { from { opacity: 0 } to { opacity: 1 } }
        .board-fade-in { animation: board-fade-in 300ms ease-out both; }
        @keyframes board-toast { from { opacity: 0; transform: translate(-50%, 6px) } to { opacity: 1; transform: translate(-50%, 0) } }
        .board-toast { animation: board-toast 220ms cubic-bezier(0.16, 1, 0.3, 1) both; }
        @keyframes board-buzz {
          0%, 62% { transform: rotate(0) }
          66% { transform: rotate(-6deg) } 72% { transform: rotate(16deg) scale(1.06) }
          78% { transform: rotate(-14deg) } 84% { transform: rotate(11deg) }
          90% { transform: rotate(-8deg) } 95% { transform: rotate(5deg) } 100% { transform: rotate(0) }
        }
        .board-buzz { animation: board-buzz 2400ms ease-in-out -1488ms infinite; }
        @media (prefers-reduced-motion: reduce) {
          .board-drift, .board-buzz, .board-chip-in { animation: none }
        }
      `}</style>

      <header className="mb-8 max-w-[1100px]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em]" style={{ color: ACCENT_INK }}>
          Messenger 3.0 · launcher · A/B
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight">
          Show all, across every visitor state
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-[#555]">
          Each row is one visitor state from HANDOFF §5, as the live composer launcher (desktop,
          centred, Zion&apos;s six launcher buttons). <b>Hover</b> a launcher to open it, use the
          icon at the top right to show all and fold back, and press anything. A line above the
          launcher says where that press lands. Recent, Open and Unread had no suggestions in the
          expanded launcher, so those rows are the proposal for how the chips sit with the recall
          card.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-4 text-[13px] leading-relaxed">
          {[
            ["Order, top to bottom", "Recall card → chip row → field. The card is about the past, the chips are new questions, and the field is nearest the visitor's hand."],
            ["Expanding stays bounded", "When Show all expands, the card folds to one line. Expanded height in returning states is about the First-conversation height + 44px, never a second panel on the page."],
            ["A chip is always a new question", "In every state, a chip opens a new conversation. The old thread stays in history and the card is still the way back. This matches what /design does in First today."],
          ].map(([hd, t]) => (
            <div key={hd} className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(0,0,0,0.05)]">
              <p className="font-semibold">{hd}</p>
              <p className="mt-1 text-[#666]">{t}</p>
            </div>
          ))}
        </div>
      </header>

      {/* board controls, sticky so they're in reach from any row */}
      <div className="sticky top-0 z-20 -mx-10 mb-2 flex items-center gap-6 border-b border-[#E6E6E8] bg-[#F6F6F7]/90 px-10 py-3 backdrop-blur">
        <div className="flex items-center gap-2.5">
          <span className="text-[12px] text-[#777]">Launchers</span>
          <Segmented
            value={view}
            onChange={setView}
            options={[
              { v: "hover", label: "Open on hover" },
              { v: "open", label: "Keep all open" },
            ]}
          />
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-[12px] text-[#777]">Show all opens</span>
          <Segmented
            value={opensAs}
            onChange={setOpensAs}
            options={[
              { v: "default", label: "Default" },
              { v: "expanded", label: "All expanded" },
              { v: "folded", label: "All folded" },
            ]}
          />
        </div>
      </div>

      {STATES.map((s, i) => (
        <section
          key={s.id}
          className="grid grid-cols-[260px_720px] gap-8 border-b border-[#E6E6E8] py-8"
        >
          <div className="pr-4">
            <p className="text-[11px] font-semibold text-[#999]">0{i + 1}</p>
            <h2 className="mt-1 text-[17px] font-semibold">{s.name}</h2>
            <p className="mt-1 text-[12px] text-[#777]">{s.when}</p>
            <p className="mt-3 text-[12px] text-[#777]">
              <span className="font-medium text-[#444]">At rest:</span> {s.rest}
            </p>
            <p className="mt-2 text-[12px] leading-relaxed">
              <span className="font-medium">Field / mic press:</span>{" "}
              <span className="text-[#666]">{s.press}</span>
            </p>
            <ul className="mt-4 list-disc space-y-1.5 pl-4 text-[12px] leading-relaxed text-[#555]">
              {s.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
          <Stage s={s} pinned={view === "open"} startExpanded={
              /* Default: First opens expanded (as /design); every returning
                 state opens folded, so the card keeps its full size. */
              opensAs === "default" ? s.id === "first" : opensAs === "expanded"
            }
          />
        </section>
      ))}

      <section className="mt-6 max-w-[1100px] pt-2">
        <h2 className="text-[17px] font-semibold">Open before the test</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[13px] leading-relaxed text-[#555]">
          <li>
            <b>One variant or two.</b>{" "}Show all and &ldquo;field / mic opens the messenger&rdquo;
            ship together in this arm. To know which one moves interaction rate, they need
            separate flags (a 2×2), or one of them held constant.
          </li>
          <li>
            <b>Expanded or folded on open.</b>{" "}By default, First opens expanded (as /design
            does) and every other state opens folded, so the card keeps its full size until the
            visitor asks for more. Use the toggle above to compare all expanded or all folded.
          </li>
          <li>
            <b>Draft + chip.</b>{" "}Proposed: the chip sends and the draft is kept. The other option
            is that the chip replaces the draft. Decide before build.
          </li>
          <li>
            <b>Unread + chip.</b>{" "}Does choosing a chip clear the unread badge? Proposed: no. Only
            opening the thread clears it.
          </li>
          <li>
            <b>Events.</b>{" "}launcher_expanded, showall_expanded, chip_clicked (state, index,
            folded | expanded), recall_opened, start_new_clicked, field_opened, mic_opened. Each
            event carries the visitor state, so the test can be read state by state.
          </li>
          <li>
            <b>Not drawn yet:</b>{" "}mobile (342 wide, scroll-to-expand), the button launcher, dark
            mode.
          </li>
        </ol>
      </section>
    </main>
  );
}
