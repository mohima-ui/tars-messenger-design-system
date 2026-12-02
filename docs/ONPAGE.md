# On-page launchers — handoff

Launchers that live **on the customer's own pages** — an ask bar in their hero,
a button in a help strip, their own "Is this right for my child?" links — and
open the TARS messenger, often with a first question already asked. Built by
Bhukya as the "on-page launcher"; this is the design for it.

Two halves, written against the code:

- **The settings** — Design → Launcher tab → **On your pages**. Code:
  `components/onpage/OnPage.tsx`, mounted in `app/design/page.tsx`
  (`OnPageGroup`). **Live** at https://tars-messenger-demo.vercel.app/design.
- **What the visitor sees on the site** — `/onpage/brightline` (a copy of the
  playground's Brightline page with a **Configuration** dropdown) and
  `/onpage/ui` (a gallery of small combinations). Code:
  `components/onpage/LauncherUI.tsx`, `app/onpage/brightline/page.tsx`.
  **Local only** — not deployed (`.vercelignore`).

Where this document and the code disagree, the code is right and this is a bug
report. The settings are reviewed; the on-site half is a working draft (§3 is
what was decided, §5 what isn't yet).

The corner launcher and the messenger themselves are specified in
[`HANDOFF.md`](HANDOFF.md); this file only covers what's new.

---

## 0. Start here

1. `npm install && npm run dev`, open `/design`, Launcher tab, scroll to the
   bottom: **On your pages**. Click a launcher to open its editor.
2. Open `/onpage/brightline` and walk the **Configuration** dropdown — every
   style × opens combination, on a real-looking page.
3. **§1–§2 are the settings, §3–§4 the site, §5 what's still open.**

**Vocabulary.** The *corner launcher* (called **Floating launcher** in the
settings) is the existing launcher in the corner of the page. An *on-page
launcher* is one of the new ones, placed by the customer inside their page.
Its three **styles** are *Composer* (we draw an ask bar), *Button* (we draw a
button) and *Your element* (the customer's own element; we only add what a
click does). Suggested feature name for docs and sales: **Inline launchers** —
it reads against "floating" and avoids "which launcher?".

---

## 1. Settings — the list

Design → Launcher tab → last group, **On your pages**. Last, as its own group,
so it never splits the corner launcher's settings (prod had it between
Placement and Placeholder).

| Part | Spec |
|---|---|
| Group title | `ON YOUR PAGES`, the Design page's own `Group` (11px uppercase, collapsible). No count badge |
| ⓘ beside the title | "Put the chat inside your pages: an ask bar in a hero, a button on a pricing card, help beside a form. They use this Launcher style and continue the same conversation." |
| Guide | 📖 `BookOpen` 14px beside the chevron, grey `#B8B8B8` → `#6D33AA` on hover, tooltip "Read the guide" |
| Card per launcher | 8×8 icon tile (`#F8F4FF` / `#6D33AA`), name (12.5px medium, truncates), status line, on/off switch, ⋯ menu |
| Status line (11px) | live: green dot + "Live · all pages" / "Live · 1 page" / "Live · N pages"; not found yet: amber dot + "Not on your site yet"; off: grey "Off" |
| Switch | the Design page's small switch (RowToggle's): 28×16, on `#8B55C3`, off `#D8D8D8`. **Off = the launcher does not appear on the site at all** — a Composer or Button isn't drawn, and the customer's own element is hidden. Settings are kept |
| ⋯ menu | Edit · Duplicate · Delete (red). Closes on a click outside or Escape. *Get code* was a duplicate of Edit — drop it, or make it "Copy code" (§5) |
| Add button | full width, 40px, dashed. **Grey at rest** (`#DCDCDC` border, `#8A8A8A` text); hover: `#C4A9E8` border, `#F8F4FF` fill, `#6D33AA` text. "+ Add a launcher to your pages" |
| Empty | just the Add button — no empty-state sentence |

---

## 2. Settings — the editor

A modal over the Design page, 1160 wide, settings column 340 on the left,
preview on the right. **One scrolling column, no steps.** Every section folds
(title + chevron, open by default).

**Header:** the launcher's name, **editable in place** (hover/focus
`#F6F6F7`; empty → shows the style as placeholder), then the **ID** as a grey
mono chip (`tars_xxxx`) that copies on click (✓ for 1.5s), as in prod, and ×.

**Footer:** "Publishes with Save Changes" · Cancel · **Add launcher** (new) /
**Save** (existing). As in prod, the editor only updates the list as a draft;
the Design page's **Save Changes** publishes it, and **Discard** undoes it,
the same as every other setting on the page.

**Controls rule.** Small **cards** (icon + label, three across) for Style,
On click, Opens at, Floating launcher, Conversation. Grey **segmented
switches** for Opens, Size, Height, Pages, React/HTML. On/off toggles use the
small switch.

**Explanations are prod's.** Wherever prod (Bhukya's build) has an ⓘ, the
design uses **its wording, word for word**, and drops any description of our
own for that setting. Matched so far: On your pages, Suggestions, Fill the
container, On a dark section, Floating launcher, Conversation, Add to your
site (Composer / Button). Not yet matched — still our wording, to be swapped
for prod's: Style, Fit, Opens, On click, Send page context, Opens at, Height,
Add to your site (Your element). Those show the selected option's one-line
description under the row until then.

Sections, in order:

| Section | Control | Options (default **bold**) and the line shown under them |
|---|---|---|
| **Style** | cards with prod's pictures (a bar with a send dot · a filled pill · a dashed box); purple when chosen | **Composer** "An ask bar" · Button "One call to action" · Your element "A button you have" |
| ↳ Composer | fields | Placeholder (**"Ask me anything…"**). Suggestions — ⓘ "Shown under the bar. A click sends the suggestion as the first message."; chips input, empty placeholder "Add a suggestion", max **4**, Enter adds; once typing, **"Press Enter ↵"** shows inside the field in the accent |
| ↳ Button / Your element | field | **Label** (both styles use the same word) |
| **Fit** *(not for Your element)* | switch + toggles | Size Small / **Medium** / Large · Fill the container (**off**), ⓘ "Off keeps it up to 420px wide." · On a dark section (**off**), ⓘ "Use when the launcher sits on a dark background." |
| **On click** *(not for Composer)* | cards | **Open chat** "The visitor starts the conversation" · Ask "Opens the chat and sends your message" · Voice "Opens straight into a call" |
| ↳ Ask | field | **Message**, ⓘ "Use {name}-style words to fill in from your page (set in Add to your site)." |
| ↳ | toggle | **Send page context** (**on**), ⓘ "The page title and link go with it, so the agent knows where they are" |
| **Opens** | switch | **Floating** / In place |
| ↳ In place | cards | **Its spot** "The chat takes the launcher's place" · Below it "The chat opens under the launcher" · An element "Anywhere on the page, by its ID" |
| ↳ An element | field | Element ID, mono, placeholder `#chat-slot` |
| ↳ In place | switch | Height Short / **Medium** / Tall |
| **Floating launcher** | cards | **Hand-off** · Both · Replace. ⓘ "Hand-off hides the floating launcher while this one is on screen. Both keeps it. Replace removes it on these pages. Text typed in one carries over to the other." |
| **Conversation** | cards | **Continue** · New if different · Always new. ⓘ "Continue keeps the visitor's current conversation. New if different starts a new one unless the current one was started from this launcher, which suits one launcher per product. Always new starts one on every click. Each new conversation counts toward your plan. An element's data-tars-conversation overrides this." |
| **Pages** | switch | **All pages** / Only some → rows of "URL contains [ ]", "+ Add a page" |
| **Add to your site** | switch + code | **React** / HTML, full-width code block with a copy button (✓ for 1.5s). ⓘ (Composer / Button) "Leave the element empty. Tars renders inside it in its own isolated layer, so your CSS can't leak in. The Tars script you already have does the rest." — for Your element, still ours: "Add the attribute to your own element. Your developer can do this in a minute." |

**The code it shows.** The ID is type-neutral (`tars_xxxx`) — prod's
`olp_composer_…` kept saying "composer" after the style changed.

```html
<!-- Composer / Button: where it should appear -->
<div data-tars-launcher="tars_h3ro"></div>

<!-- Your element, On click → Ask -->
<button
  data-tars-launcher="tars_q9fa"
  data-tars-message="Is {name} a fit for my child?"
  data-tars-context='{"name": "ADHD evaluation"}'>
  Is this a fit?
</button>
```

**Preview.** A page skeleton with the launcher in its hero; click it to see it
open the way the settings say. Desktop only (no device switch in the editor).

**Removed from prod's editor:** the Status section
and "ID · Full guide" line, step tabs, ⓘ on every label.

---

## 3. On the site — what the visitor sees

Colours come from the tenant accent. Brightline's is **`#FFA300`**
(`BRIGHTLINE_ACCENT` in `app/brightline/content.ts`, their
`--color-brightline-orange`); everything below is derived from it.

### 3.1 The Composer (ask bar)

| Part | Spec |
|---|---|
| Bar | 58 tall, **12px radius**, white, 1px `#DCD8CF`, no shadow. Focus: 3px `rgba(255,163,0,.2)` ring. Sparkle 16px in the accent. Text 15px |
| Send | **always the accent**, 46×46, **8px radius**, navy arrow `#1F2A44` (7.1:1), 2.5 stroke, grows 5% on hover |
| Placeholder | rotates like the corner composer: types **45ms/char**, holds **600ms + 280ms/word**, erases **22ms/char**. Grey `#6B7280`, **no fake cursor**. Stops on focus, typing, or once asked |
| Ring | a 2px line of the accent travelling round the bar, one lap / **5200ms** (spinning conic gradient behind a mask, as `GlassComposer`). Same stop conditions; hidden under reduced motion |
| Chips | white pills, 1px `#DCD8CF`, 14px, 16×8 padding, 8 gap. Hover: fill = accent 10% on white, edge `#F2C266` |
| Starters (Brightline) | My child is anxious · ADHD evaluation · Insurance & cost · Online therapy |

### 3.2 Composer · In place — the answer on the page

After recovery.com's "Ask a question about this center": **not a chat**, a
Q&A that belongs to the page. Used by **Below it** and **On a section
background**.

1. The **question stays in the bar**, with a small × to clear it (back to the
   starters).
2. While it thinks: three soft lines (92 / 84 / 58% wide, 12 tall, accent
   16%) pulse — no spinner.
3. The answer arrives after **900ms** and **streams at 40ms a word**, as plain
   text, 17px / 1.6, no bubble, no avatar, no header.
4. **No chips while it writes.** When the last word is in, 4 **follow-up
   chips** matched to the answer fade in, and **Continue in chat ↗** (14px,
   `#9A5B00`) on the right, which opens the full messenger with that Q&A in it.
5. **One question, one answer.** A new question replaces the answer.
6. The answer area **eases to its new height** (320ms
   `cubic-bezier(0.16, 1, 0.3, 1)`) instead of stepping a line at a time.

**On a section background:** the same, inside a soft panel — `#FFF6D9`, 1px
`#F7E7B0` edge, 24px radius, 20px padding. No heading. (Replaces the earlier
"dark band" version.)

### 3.3 Composer · In place · Its spot — the bar opens into the chat

The bar's own white box grows into a **conversation in the same place**:

- slim header: accent-tinted sparkle tile, "Brightline", × (back to the bar)
- thread: the visitor's messages as `#FFF0BF` bubbles on the right, answers as
  plain 16px text streaming at **45ms a word** (reply after 1100ms)
- **3 follow-up chips under the latest answer, only once it has finished**
- the bar at the bottom becomes the message field: "Ask a follow-up…", 50
  tall, `#F8F6F1`, 12px radius, send 36×36
- grows with the conversation up to **360**, then scrolls inside

### 3.4 Everything else opens the full messenger

| Setup | Opens |
|---|---|
| Composer · Floating | the full messenger window, bottom right, 380 × 540, 24 from the edges |
| Composer · In place · An element | the full messenger in the customer's slot (on Brightline, where the hero illustration was) |
| Button · Floating / Its spot | the window / the button turns into the messenger in its place |
| Your element · Floating | the window, first message from `data-tars-message` |
| Your element · Its spot | **the element's container becomes the chat** — on Brightline the clicked treatment card turns into it, in its grid cell |
| Your element · Below it | the chat opens **full width under the clicked card's row** (one tall card would break the grid); the clicked card gets a 3px navy outline |
| Your element · An element | every link opens the chat in **one slot** (above the cards on Brightline) |

Rule of thumb for customers: **big single element → Its spot · element in a
normal column → Below it · many repeated elements or a grid → An element.**

### 3.5 The corner launcher alongside

| Floating launcher | Behaviour |
|---|---|
| **Hand-off** | hidden while the on-page launcher is on screen (IntersectionObserver, threshold 0.05); appears once it scrolls away, hides again on the way back |
| Both | always there, until the messenger window opens |
| Replace | removed on those pages (never shown) |

**Typed text carries over**: text typed into the on-page
Composer and not yet sent appears in the floating launcher when it takes over,
and the other way round. Not built in the `/onpage` prototype yet.

The corner launcher is 44 round, accent, navy icon.

### 3.6 Always in view

When a chat or answer opens on the page, the page scrolls so **the whole
thing is visible**, and keeps doing so as it grows (ResizeObserver): scroll
just enough to show its bottom (20 above the fold), never pushing its top
under the page's sticky bars (124 on the Brightline copy). Taller than the
screen → its top lines up under the bars.

### 3.7 Don't move the page around it

Anything beside a growing answer must not shift. The Brightline hero grid was
vertically centred, so every new line re-centred the illustration — the hero
is now **top-aligned**. Measured: the illustration stays at the same y for the
whole 5-second ADHD answer.

---

## 4. Accessibility (WCAG 2.2 AA)

| Element | Contrast |
|---|---|
| Navy `#1F2A44` on the accent (send, button text, corner icon) | 7.1 : 1 |
| Chip text on white / on hover tint | ≥ 12 : 1 |
| Links ("Continue in chat", "Open full chat") `#9A5B00` on the page | 5.1 : 1 |
| Placeholder `#6B7280` on white | 4.8 : 1 |

- White on the accent is **2.7 : 1 — never use it** for text or icons.
- Visible focus: 2px `#9A5B00` outline, 2px offset, on chips, send, buttons
  and links.
- The ask field has `aria-label="Ask Brightline a question"` (the placeholder
  rotates, so it can't be the label); answers are `aria-live="polite"`.
- Rotating placeholder and ring stop under `prefers-reduced-motion`.

---

## 5. Still open

1. **Status ("Live" / "Not on your site yet").** Needs the script to report
   which launcher IDs it found on which pages. If that can't ship, drop the
   status line rather than show a guess.
2. ~~**Replace**~~ — settled by prod's tooltip: it removes the floating
   launcher on these pages.
3. **Off hides the customer's own element.** Confirm clients are fine with our
   script hiding their element when the launcher is switched off.
4. **Your element · Its spot on a small element** (a link in a card footer):
   use the nearest sensible container, or warn in settings that Its spot
   needs a big element.
5. **⋯ → Get code**: make it "Copy code" (copies the snippet, shows ✓) or
   remove it.
6. **Mobile** for the on-site half isn't designed yet (the settings are).
7. **Answers** on `/onpage/*` are canned sample text, not an agent; the
   ADHD/insurance figures are made up for the demo.
8. **Naming**: "On your pages" in settings; *Inline launchers* proposed for
   docs and sales.

---

## 6. Where things are

```
components/onpage/OnPage.tsx        settings: list, editor, Toggle/Seg/Cards
app/design/page.tsx                 OnPageGroup — the group in the Launcher tab
app/onpage/page.tsx                 /onpage — the settings on their own, with a site preview
components/onpage/LauncherUI.tsx    on the site: Composer, AskModule, InlineChat, Chat, ring, chips
app/onpage/brightline/page.tsx      /onpage/brightline — every configuration on Brightline
app/onpage/ui/page.tsx              /onpage/ui — the combination gallery
app/brightline/content.ts           BRIGHTLINE_ACCENT
.vercelignore                       keeps /onpage/* (and other local work) out of the deploy
```

Playground this was audited against:
https://onpage-launchers-playground.vercel.app/
