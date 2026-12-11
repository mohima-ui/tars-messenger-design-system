# On-page launchers — handoff (this release)

Launchers that live **on the customer's own pages** (an ask bar in their
hero, a button in a help strip, their own "Is this right for my child?"
links) and open the TARS messenger, often with a first question already
asked. Bhukya's build; this is the design for **this release**, as agreed in
the review on **Dec 11, 2026**.

| | Where |
|---|---|
| Settings (the editor) | Design → Launcher tab → **On your pages**. Live: https://tars-messenger-demo.vercel.app/design. Local: `/design/v2` |
| Code | `components/onpage/EditorV2.tsx` (editor), `components/onpage/OnPage.tsx` (list, preview, `colorsFor()`) |
| On a site (exploration) | Desktop: http://localhost:3000/onpage/brightline. It also shows the Version 2 options (§10)<br>Phone: http://localhost:3000/onpage/mobile, this release's options on a 390 × 844 phone<br>Both local only: run the repo with `npm run dev` |

Where this document and `EditorV2.tsx` disagree, the code is right and this
is a bug report. Items marked **Build** are rules the prototype doesn't
follow yet: build them as written here.

**Contents.** 1 What changed · 2 Vocabulary · 3 The list · 4 The editor ·
5 What the visitor sees · 6 Colour: one accent · 7 Corners · 8 Motion ·
9 Accessibility · 10 Version 2 · 11 Still open · 12 Where things are

---

## 1. What changed since the last handoff

### 1.1 Changed

| Before | Now |
|---|---|
| Styles: Composer · Button · Your element | **Ask bar · Ask button · Your element**. "Composer" clashed with the messenger's own composer |
| Cards for most choices, a line of explanation under each | **Segmented tabs** that fit their words; explanations only in the ⓘ tooltip beside the label |
| Sections fold (title + chevron) | Plain section headings, no folding |
| Header: name, then the ID as a grey chip beside it | Name on the left; ID + copy on the **right**, beside × |
| Opens: Floating / In place → Its spot · Below it · An element | **Floating · Element**, for every style |
| Floating launcher: Hand-off · Both · Replace | **Hand-off** (default) · **Both** |
| Conversation: Continue · New if different · Always new | **Continue** (default) · **Start new** |
| On click: Open chat · Ask · Voice | **Open chat · Ask** |
| Pages: rows of "URL contains [ ]" + "+ Add a page" | One field with an inline **+ Add** button; rules become chips under it |
| Icon off: the icon tiles disappear | Tiles stay, **greyed out and disabled**, so nothing below jumps |
| "On a dark section" toggle for every style | Ask bar: **Background None / Section / Dark**. Ask button: **On a dark background** toggle |
| Launchers drawn in TARS purple, always pill-shaped | Drawn in the **messenger's accent** (§6) and **corners** (§7) |

### 1.2 New

- **Icon** picker (on/off + 7 icons) for Ask bar and Ask button: the same set as the corner launcher's.
- **Suggestions alignment** for the Ask bar: Left / **Center** / Right.
- **Ask button Style**: **Filled** / Stroke.
- **Element ID** pre-filled with a unique slot ID; the snippet includes the empty slot element.

### 1.3 Removed from the editor

| Removed | Why | Back when |
|---|---|---|
| Opens → Below it (Ask bar), Small card (Ask button, Your element) | They need the messenger's full UI (generative UI, tables, gambits, agent tools) in a small space; undecided | Version 2 (§10) |
| Opens → Its spot, Inline thread | Same question, and lower priority | Later (§10.4) |
| Height (Short / Medium / Tall) | Only the in-place options used it | With them |
| Floating launcher → Replace | Hand-off and Both cover it | — |
| Conversation → New if different | Edge case (booking twice); overkill for now | If needed |
| On click → Voice | Voice agent not ready | When it ships |
| "Send page context" explanation line | Self-explanatory | — |

### 1.4 Saved launchers that use a removed value

They open in the editor as the nearest kept value, and save as that:

| Saved value | Becomes |
|---|---|
| Floating launcher: Replace | Hand-off |
| Conversation: New if different | Continue |
| On click: Voice | Open chat |
| Opens: Its spot / Below it / Small card / Inline thread | Floating |
| Name "Composer N" / "Button N" | "Ask bar N" / "Ask button N" (custom names untouched) |

---

## 2. Vocabulary

| Term | Means |
|---|---|
| **Floating launcher** | The existing launcher in the page corner (prod's word, kept in the settings). Also *corner launcher* in this doc |
| **On-page launcher** | One of the new launchers, placed inside the customer's page |
| **Ask bar** | We draw a bar the visitor types a question into |
| **Ask button** | We draw a button |
| **Your element** | The customer's own element; we only add what a click does |
| **Accent**, **Corners** | The messenger's settings in Design → Appearance. On-page launchers follow both |

---

## 3. The list

Design → Launcher tab → last group, **ON YOUR PAGES**.

| Part | Spec |
|---|---|
| Group title | `ON YOUR PAGES`, the Design page's `Group` (11px uppercase, `#9A9A9A`) |
| ⓘ | "Put the chat inside your pages: an ask bar in a hero, a button on a pricing card, help beside a form. They use this Launcher style and continue the same conversation." |
| Guide | 📖 `BookOpen` 14px, `#B8B8B8` → `#6D33AA` on hover, tooltip "Read the guide" |
| Card per launcher | icon tile (`#F8F4FF` / `#6D33AA`), name (12.5px medium, truncates), status line, on/off switch, ⋯ menu |
| Status line (11px) | live: green dot + "Live · all pages" / "Live · N pages"; not found: amber dot + "Not on your site yet"; off: grey "Off" |
| Switch | 28×16, on `#8B55C3`, off `#D8D8D8`. **Off = not shown on the site at all** (Your element: the customer's element is hidden). Settings kept |
| ⋯ menu | Edit · Duplicate · Delete (red). Closes on outside click or Escape |
| Add button | full width, 40 tall, dashed `#DCDCDC`, text `#8A8A8A`; hover `#C4A9E8` edge, `#F8F4FF` fill, `#6D33AA` text. "+ Add a launcher to your pages" |
| Empty | only the Add button |

---

## 4. The editor

### 4.1 Frame

| Part | Spec |
|---|---|
| Modal | 1000 wide × up to 720 tall (`min(720px, 100vh − 48px)`), 16px radius, over `rgba(0,0,0,.3)`; click outside closes |
| Columns | settings 340 wide on the left, scrolls; preview fills the right on `#FAFAFB`, 20px padding |
| Header | 56 tall, 20px side padding, 1px bottom line |
| Footer | 56 tall, right-aligned: "Publishes with Save Changes" (12px muted) · **Cancel** (outlined) · **Add launcher** (new) / **Save** (existing), filled purple |

**Header, left: the name.** 15px semibold, editable in place. The field sizes
to its text (min 80, max 480). Hover/focus: `#F6F6F7` fill, 6px radius.
Empty shows the style name as placeholder (`#B5B5BD`).

**Header, right: the ID**, then a 1px × 20 divider, then × (32 round,
`#F4F4F5` on hover). The ID is `tars_xxxx` in 12px mono, muted, followed by a
copy icon; no fill at rest, `#F4F4F5` on hover. Click copies; the icon turns
into a green ✓ for 1.5s.

**Save flow.** The editor updates the Design page's draft only; the page's
**Save Changes** publishes and **Discard** undoes, like every other setting.

### 4.2 Controls

| Control | Spec |
|---|---|
| **Tab row** | Label on the left (12.5px), tabs on the right. Tabs **fit their words**: each segment is its text + 10px each side, 28 tall, 12px text; right edges line up down the column. Track **light purple `#F8F4FF`**, 8px radius, 2px inset, no border. Chosen: **white**, 600 weight, text `#6D33AA`, shadow `0 1px 2px rgba(0,0,0,.08)`. Others: transparent, 500 weight, text `#7A6A8C`, `#4A3A5C` on hover. Same look as the Design page's Launcher / Messenger tabs |
| **ⓘ tooltip** | 14px `Info` icon after the label, `#B8B8B8`. Hover shows a dark tip above (`#333`, 11px white, max 250 wide). No explanation lines under controls |
| **Toggle** | the Design page's small switch |
| **Field** | 36 tall, 1px `#E5E5E5`, 8px radius |
| **Section** | 20px vertical padding, 1px divider; optional 11px uppercase title (STYLE, CONTENT, FIT, ON CLICK) |

### 4.3 Settings

Defaults in **bold**. Tooltip text is exact.

| Section | Setting | Options | Tooltip / notes |
|---|---|---|---|
| **Style** | 3 cards (picture, name, one line) | **Ask bar** "A bar where visitors type a question" · Ask button "A button that opens the chat" · Your element "Connect a button already on your site" | Switching keeps the other settings; an Opens the style can't use falls back to Floating. Chosen card: `#C4A9E8` edge, `#F8F4FF` fill |
| **Content** · Ask bar | Icon | toggle (**on**) + 7 tiles: **Sparkles**, Search, Conversation, Idea, Text search, Telescope, Brain | Tiles 44 tall, one row. Off: tiles at 40% opacity, not clickable, same place |
| | Placeholder | field, **"Ask me anything…"** | |
| | Suggestions | chips input, max **4**, Enter adds; alignment menu at the label's right: Left / **Center** / Right | "Up to 4, shown under the bar. A click sends it as the first message." Alignment hidden when Fill the container is on |
| **Content** · Ask button | Style | **Filled** / Stroke | |
| | Icon | as Ask bar | Before the label |
| | Label | field, **"Ask us"** | |
| **Content** · Your element | Label | field | Used in the snippet only |
| **Fit** (not Your element) | Size | Small / **Medium** / Large | §5.1 |
| | Background (Ask bar) | **None** / Section / Dark | One choice; they never combine |
| | On a dark background (Ask button) | toggle, **off** | |
| | Fill the container | toggle, **off** | "Off keeps it up to 420px wide." |
| **On click** (not Ask bar) | Action | **Open chat** / Ask | |
| | Message (Ask only) | field, placeholder "I'd like to know about {name}" | "Sent for the visitor as their first message when they click. {name} is filled in from the element it sits on." |
| | Send page context | toggle, **on** | |
| **Opens** | | **Floating** / Element | "Floating opens the messenger in the corner. Element opens the chat in a spot on your page, by its ID." |
| | Element ID (Element only) | mono field, pre-filled `#tars-slot-launcher-xxxx` (from the launcher's ID) | "A unique ID for this launcher, so it can't clash with anything on your page. Paste the empty element from the snippet below where the conversation should open." |
| **Floating launcher** | | **Hand-off** / Both | "Hand-off hides the corner launcher while this one is on screen, and brings it back once it scrolls away. Both keeps the corner launcher on screen too." |
| **Conversation** | | **Continue** / Start new | "Continue picks up the visitor's current conversation. Start new begins a fresh one on every click, and each new conversation counts toward your plan." |
| **Pages** | | **All pages** / Only some | Only some: one 36-tall field, mono 12px, placeholder `/pricing or /docs/**`, inline **+ Add** (28 tall, fill `#F3EDFC`, hover `#EADFFA`, purple ink, 50% while the field is empty). Enter also adds. Rules become chips (`#F8F4FF`, mono 12px, ×) |
| **Add to your site** | | **React** / HTML + code block | Ask bar / Ask button: "Put this empty element where it should appear. The Tars script you already have does the rest." Your element: "Add the attribute to your own element." Code block `#FAFAFB`, mono 11.5px, copy button top right (✓ 1.5s) |

### 4.4 The code it shows

```html
<!-- Ask bar / Ask button: where it should appear -->
<div data-tars-launcher="tars_h3ro"></div>

<!-- Your element, On click → Ask -->
<button
  data-tars-launcher="tars_q9fa"
  data-tars-message="Is {name} a fit for my child?"
  data-tars-context='{"name": "ADHD evaluation"}'>
  Is this a fit?
</button>

<!-- Opens → Element: added under either of the above -->
<!-- where the conversation opens -->
<div id="tars-slot-launcher-h3ro"></div>
```

React: self-closing tags, comments as `{/* … */}`, and
`data-tars-context={JSON.stringify({ name: "ADHD evaluation" })}`.

### 4.5 Preview

A grey page skeleton with the launcher in its hero, drawn with the
messenger's accent (§6). Desktop only. Clicking it opens the chat the way
Opens says. It resets when Style, Opens or On click change.

---

## 5. What the visitor sees

### 5.1 Sizes

| Size | Ask bar / Ask button height | Icon | Ask button text |
|---|---|---|---|
| Small | 40 | 14 | 13.5px |
| **Medium** | 48 | 16 | 13.5px |
| Large | 56 | 18 | 15px |

Fill the container off: Ask bar up to 420 wide; Ask button hugs its label
(22px side padding). On: 100% of the customer's container.

### 5.2 Ask bar

| Part | Colour (§6) | Shape (§7) |
|---|---|---|
| Bar | fill white, 1px border `BAR_EDGE` (no border on Section) | **control** |
| Icon | `ACCENT`, 16px from the left | — |
| Placeholder | 13px, `HINT` | — |
| Send | fill `ACCENT`, arrow `ON_ACCENT`; square `height − 10`, 5px from the right | **control − 5** |
| Suggestions | fill `CHIP`, text `INK`, no border. Hover: fill `CHIP_HOVER`, 1px border `CHIP_EDGE`. 8px under the bar, 8px apart, aligned per setting | **chip** |
| Section background | panel fill `PANEL`, 20px padding around the bar and suggestions | **panel** |
| Dark background | See **§6.6**: bar white 8% with a white border, icon `ON_DARK`, white text, outlined white suggestions, send unchanged | as above |

The three backgrounds, with Brightline's accent `#FFA300` (Soft corners):

| Background | Looks like |
|---|---|
| **None** | ![Ask bar, Background None](images/onpage/ask-bar-none.png) |
| **Section** | ![Ask bar, Background Section](images/onpage/ask-bar-section.png) |
| **Dark** | ![Ask bar, Background Dark](images/onpage/ask-bar-dark.png) |

### 5.3 Ask button

| Variant | Colour (§6) | Shape (§7) |
|---|---|---|
| Filled | fill `ACCENT`; label and icon `ON_ACCENT` | **control**; height per Size, 22px side padding, 500 weight, icon 8px before the label |
| Stroke | transparent; 1.5px border, label and icon `INK` | same |
| Stroke, on a dark background | border, label and icon `ON_DARK` | same |
| Filled, on a dark background | unchanged | same |

### 5.4 Your element

The customer's own element, untouched. The script only adds what a click
does (On click + Opens). Off hides it.

### 5.5 On click

| Action | Behaviour |
|---|---|
| **Open chat** | Opens the messenger; the visitor starts |
| Ask | Opens the messenger and sends **Message** as the visitor's first message; `{name}` filled from `data-tars-context` |

Send page context on: the page title and URL go with the conversation.

### 5.6 Opens

| Opens | Behaviour |
|---|---|
| **Floating** | The messenger window opens bottom right, **growing out of the clicked launcher** (animation in §8) |
| Element | The messenger opens inside the customer's slot element, filling it. The slot's size is the customer's, so the page doesn't jump |

Messenger window: white, radius **panel** (§7), 1px `rgba(0,0,0,.07)` ring,
shadow `0 2px 6px rgba(20,20,40,.06), 0 24px 60px -18px rgba(20,20,40,.32)`.

### 5.7 Floating launcher alongside

| Setting | Behaviour |
|---|---|
| **Hand-off** | The corner launcher hides while the on-page launcher is on screen (IntersectionObserver, threshold 0.05), shows once it scrolls away, hides again on the way back. The hero Ask bar "becomes" the corner launcher on scroll |
| Both | The corner launcher stays, until the messenger window opens |

### 5.8 Conversation

| Setting | Behaviour |
|---|---|
| **Continue** | Picks up the visitor's current conversation, if any |
| Start new | A fresh conversation on every click; each counts toward the plan |

### 5.9 On a phone

Under **640px** wide (the messenger's own phone breakpoint). The settings are the same; a few behave differently
because of the small screen and the keyboard. Try it locally:
http://localhost:3000/onpage/mobile (390 × 844).

| The page | Floating: full screen | Element: in the slot |
|---|---|---|
| ![Ask bar on a phone](images/onpage/phone-page.png) | ![Messenger full screen on a phone](images/onpage/phone-floating.png) | ![Chat in the page slot on a phone](images/onpage/phone-element.png) |

**Ask bar**

| Part | On a phone |
|---|---|
| Width | Always the **full width** of the page's content (the page's own margins, 16px in the lab). *Fill the container* doesn't apply |
| Height | Small **44** (not 40), Medium 48, Large 56. Nothing tappable under 44 |
| Text | **16px** for the placeholder and for every field the visitor types in, including the messenger's. Under 16px, iPhones zoom the page in on focus |
| Tap | **Doesn't type on the page.** A tap opens the messenger (per Opens) with the message field focused and the keyboard up, so the keyboard never covers a small bar. The bar is a button styled as a field, `aria-label` "Ask {brand} a question" |
| Suggestions | **Stacked**: they wrap onto as many rows as they need, left-aligned, 8px apart, 36 tall, 14px. *Alignment* doesn't apply. A tap opens the messenger with that question sent |
| Section / Dark | As desktop (§5.2, §6.6), panel padding 16 |

**Ask button**

| Part | On a phone |
|---|---|
| Height | Small **44**, Medium 48, Large 56 |
| Width | Hugs its label; *Fill the container* makes it full width, as desktop |

**Your element** — the customer's own link or button; its tap area should be
at least **44** tall (the lab pads the link to 44).

**Opens**

| Opens | On a phone |
|---|---|
| **Floating** | The messenger is a **full-screen sheet** (100% wide, `100dvh` tall, no corners, no shadow). It **grows out of the tapped launcher** to full screen: position, size and corner radius (24 → 0), opacity 0.6 → 1, **420ms `cubic-bezier(0.16, 1, 0.3, 1)`**. Reduced motion: a 150ms fade. × closes it and returns the visitor to the **same scroll position**. **Build:** focus goes back to the launcher (not in the lab) |
| Element | The chat opens **in the customer's slot**, `min(520px, 100dvh − header − 24px)` tall, rounded **panel**. The page scrolls smoothly so the slot's top sits **12px under the site's sticky header**. The slot is the customer's: nothing else on the page moves |

**Floating launcher**

| Setting | On a phone |
|---|---|
| **Hand-off** | As desktop: the corner launcher hides while the on-page launcher is on screen |
| Both | The corner launcher stays, as desktop |
| Either | The corner launcher **hides while the full-screen messenger is open** |

**Build** (not in the lab): the messenger's own message field is 15px in the
prototype; make it 16px on phones.

---

## 6. Colour: one accent

### 6.1 The rule

On-page launchers have **no colour settings of their own**. Every colour
comes from **one value: the messenger's accent** (Design → Appearance).
Re-theming a tenant changes that one value and everything follows: fills,
text, borders, suggestion backgrounds, the Section panel.

Each derived colour **keeps the accent's hue** and sets its own
**lightness** (L, 0 = black, 1 = white) and **chroma** (C, how colourful),
using CSS relative colour in OKLCH:

```css
--accent: #5B2D9E;   /* the one input */

--on-accent:  white;  /* or oklch(from var(--accent) 0.30 calc(c * 0.5) h), §6.3 */
--ink:        oklch(from var(--accent) clamp(0.28, calc(l * 0.8), 0.5) calc(c * 0.8) h);
--chip:       oklch(from var(--accent) 0.925 calc(c * 0.5)  h);
--chip-hover: oklch(from var(--accent) 0.89  calc(c * 0.65) h);
--chip-edge:  oklch(from var(--accent) 0.78  calc(c * 0.55) h);
--bar-edge:   oklch(from var(--accent) 0.88  calc(c * 0.35) h);
--panel:      oklch(from var(--accent) 0.972 calc(c * 0.25) h);
--hint:       oklch(from var(--accent) 0.55  0.02 h);
--on-dark:    oklch(from var(--accent) 0.88  min(c, 0.09) h);
```

Code: `colorsFor(accent)` in `components/onpage/OnPage.tsx`.

### 6.2 What each colour is for

| Token | Job | Used on |
|---|---|---|
| `ACCENT` | **Background** of anything that carries the brand | Send button, Filled button, Ask bar icon |
| `ON_ACCENT` | **Text and icons on an accent background** | Send arrow, Filled button label and icon |
| `INK` | **Text** on white or on a light tint; dark shade of the accent | Suggestion text, Stroke button label, icon and border, "Continue in chat" |
| `CHIP` | **Suggestion background** | Suggestions at rest |
| `CHIP_HOVER` | Suggestion background, hover | Suggestions on hover |
| `CHIP_EDGE` | Suggestion **border**, hover | Suggestions on hover |
| `BAR_EDGE` | Ask bar **border** | Ask bar (Background None) |
| `PANEL` | **Section background**: a very light tint | Background Section |
| `HINT` | **Placeholder** text: near-grey with a trace of the hue | Ask bar placeholder |
| `ON_DARK` | **Text, icons and borders on a dark background**: a light shade | Background Dark, Ask button on a dark background |

Not derived: the Ask bar and messenger are **white**; on Dark, the bar and
suggestion borders are **white at 8–25%**.

### 6.3 Text on the accent: white or deep

| White text on the accent | `ON_ACCENT` is |
|---|---|
| ≥ 4.5 : 1 (most accents: purples, blues, reds, greens) | **white** |
| < 4.5 : 1 (light accents: oranges, yellows, light blues) | a **deep shade of the accent**: L 0.30, C `c × 0.5` (≈ 7 : 1) |

Decided from the accent's WCAG relative luminance *Y*: white if
`1.05 / (Y + 0.05) ≥ 4.5`.

### 6.4 Rules

1. **Never the raw accent for text** on white or a tint. Use `INK`.
2. **Never white text on a light accent.** Text on an accent background is always `ON_ACCENT`.
3. **On a dark background**, text, icons and borders use white or `ON_DARK`, never the raw accent. Accent backgrounds (send, Filled button) stay `ACCENT`. Full rule in §6.6.
4. **Borders are light, text is dark.** `BAR_EDGE` and `CHIP_EDGE` are light shades; `INK` is a dark one. The Stroke button is the exception: its border is `INK`, so border and label match.
5. **Build: suggestion text on hover.** With `INK` as above, text on `CHIP_HOVER` falls just under 4.5 : 1 for bright reds and oranges (§6.5). For suggestion text, cap `INK`'s lightness at **0.45**: `oklch(from var(--accent) clamp(0.28, calc(l * 0.8), 0.45) calc(c * 0.8) h)`. Tested: Vodafone 4.6 : 1, Brightline 5.2 : 1; purple and blue unchanged.

### 6.5 Worked examples

sRGB approximations of the OKLCH values (browsers may differ by one step).

| Token | TARS purple `#5B2D9E` | Global Payments `#120BF4` | Vodafone `#E60000` | Brightline `#FFA300` |
|---|---|---|---|---|
| `ON_ACCENT` | white | white | white | `#482300` |
| `INK` | `#411F74` | `#0A06B5` | `#AB0000` | `#935100` |
| `CHIP` | `#ECDBFF` | `#B6E4FF` | `#FFC8B8` | `#FFDDA8` |
| `CHIP_HOVER` | `#E2CBFF` | `#9DD5FF` | `#FFB19E` | `#FFCE87` |
| `CHIP_EDGE` | `#BDABED` | `#85B3FF` | `#FF9686` | `#DFAD74` |
| `BAR_EDGE` | `#DBD0FB` | `#B7D7FF` | `#FFC3B8` | `#F2D1AD` |
| `PANEL` | `#F8F0FF` | `#DEF6FF` | `#FFE8DF` | `#FFF1D7` |
| `HINT` | `#726F7C` | `#6C727E` | `#7D6D6B` | `#797065` |
| `ON_DARK` | `#DDCCFF` | `#BBD7FF` | `#FFC2B5` | `#FECD96` |

Contrast (: 1):

| Pair | Purple | GP blue | Vodafone | Brightline |
|---|---|---|---|---|
| `ON_ACCENT` on `ACCENT` | 9.1 | 8.8 | 4.8 | 6.9 |
| `INK` on white | 12.6 | 12.3 | 7.7 | 6.1 |
| `INK` on `CHIP` | 9.7 | 9.1 | 5.2 | 4.7 |
| `INK` on `CHIP_HOVER` | 8.5 | 7.9 | **4.4** → 4.6 | **4.2** → 5.2 |
| `HINT` on white | 4.9 | 4.8 | 4.9 | 4.9 |
| `ON_DARK` on `#1A1A1A` | 11.7 | 11.8 | 11.3 | 11.9 |

Bold: under 4.5 today; the value after → is with rule 6.4.5.

### 6.6 Dark background

For an Ask bar with **Background → Dark**, or an Ask button with **On a dark
background** on. The customer's page is dark, so the launcher turns
**see-through and light-on-dark**: white is laid over their background
instead of covering it, and the accent shows only where it already stands
out.

![Ask bar on a dark background](images/onpage/ask-bar-dark.png)

**Ask bar on dark**

| Part | Light page | Dark background |
|---|---|---|
| Bar fill | white | **white 8%** over the page (`rgba(255,255,255,.08)`) |
| Bar border | `BAR_EDGE` | **white 22%** today. **Build: white 45%**, so the field's edge is ≥ 3 : 1 (WCAG 1.4.11) |
| Icon | `ACCENT` | `ON_DARK` (light shade of the accent) |
| Typed text | `INK` | **white** |
| Placeholder | `HINT` | **white 70%** |
| Send button | `ACCENT` fill, `ON_ACCENT` arrow | **unchanged** |
| Focus ring | accent 25% | white 25% |
| Suggestions, rest | `CHIP` fill, `INK` text, no border | **no fill**, **white** text, 1px **white 25%** border |
| Suggestions, hover | `CHIP_HOVER` fill + `CHIP_EDGE` border | **Build:** white 8% fill + white 40% border |
| "Continue in chat ↗" | `INK` | `ON_DARK` |
| Thinking lines | `CHIP` | white 14% |
| Divider above the answer | warm grey | white 14% |

**Ask button on dark**

| Variant | Light page | On a dark background |
|---|---|---|
| Filled | `ACCENT` fill, `ON_ACCENT` label and icon | **unchanged** |
| Stroke | 1.5px `INK` border, `INK` label and icon | 1.5px **`ON_DARK`** border, **`ON_DARK`** label and icon |

**Rules**

1. **Add white, don't paint.** On dark, surfaces are white at a low opacity over the customer's background, so their colour shows through. Never a solid grey or a dark accent tint.
2. **Text is white** (typed text, suggestions). **Accent-coloured text, icons and strokes become `ON_DARK`**: the accent at lightness 0.88, still the brand's hue, light enough to read.
3. **Accent fills stay.** The send button and Filled button keep `ACCENT` + `ON_ACCENT`; a bright accent already stands out on dark.
4. **Never the raw accent for text or icons on dark.** A dark accent (navy, purple) disappears on a dark page.
5. **Opacity scale for white:** 8% fills · 14% dividers and loading · 22–25% borders at rest · 40–45% borders that must be seen (field edge, hover) · 70% secondary text · 100% primary text.
6. **When to use Dark:** only when white text on the customer's background is **≥ 9 : 1** (very dark: near-black, deep navy, deep teal). Below that, the 70% placeholder falls under 4.5 : 1; use Background None or Section instead.

**Checked** (: 1) on Brightline's teal band `#234B63`, a near-black `#1A1A1A` and a dark grey `#3A3A3A`:

| Pair | Teal | Near-black | Dark grey |
|---|---|---|---|
| White on the page | 9.3 | 17.4 | 11.4 |
| White text in the bar | 7.5 | 14.0 | 8.9 |
| Placeholder (white 70%) in the bar | 4.6 | 7.7 | 5.4 |
| `ON_DARK` in the bar (purple / Brightline) | 5.0 / 5.1 | 9.4 / 9.6 | 6.0 / 6.1 |
| Bar border, white 22% → 45% | 1.7 → 3.3 | 1.9 → 4.5 | 1.8 → 3.7 |

---

## 7. Corners: follow the messenger

On-page launchers have **no corner setting of their own**. They take the
messenger's **Corners** (Design → Appearance: Sharp / Soft / Round), so the
launcher on the page and the messenger it opens look like one product.

The messenger's corner scale has roles; each on-page part uses one:

| Role | Sharp | Soft | Round | On-page parts |
|---|---|---|---|---|
| **panel** | 8 | 18 | 26 | Messenger window, Section background |
| **control** | 8 | 14 | pill | Ask bar, Ask button |
| **chip** | 6 | pill | pill | Suggestions |
| **control − 5** | 4 | 9 | pill | Send button inside the Ask bar |

- **Pill** = fully round (`9999px`).
- **Nested corners:** an element inset *n* px inside another uses the outer radius minus *n*, never below 4, so the two curves run parallel. The send button sits 5px inside the bar, hence control − 5.
- Source of the scale: `CORNERS` in `app/design/page.tsx`.

**Build.** The prototype still draws every on-page launcher as a pill (the
Round look) whatever Corners is set to. Build from this table.

---

## 8. Motion

![The floating messenger growing out of the Ask button](images/onpage/messenger-open.gif)

*Floating open, at real speed: the window grows out of the clicked Ask button into the corner.*

| What | Spec |
|---|---|
| **Floating open** | The white messenger window starts at the clicked launcher's box and animates position, width and height to its place bottom right, opacity 0.6 → 1, **520ms `cubic-bezier(0.16, 1, 0.3, 1)`**. No accent colour in the motion. Runs only from a click under 800ms old; otherwise the window simply appears. Prototype: `Morph` in `app/onpage/brightline/page.tsx` |
| Suggestion hover | fill and border, 200ms ease-out |
| **Build:** reduced motion | Under `prefers-reduced-motion`, Floating open is a plain 150ms fade |

---

## 9. Accessibility (WCAG 2.2 AA)

- Text contrast per §6.5; with rule 6.4.5 every text pair is ≥ 4.5 : 1 for the tested accents.
- Ask bar input needs an `aria-label` (e.g. "Ask {brand} a question"); the placeholder is not a label.
- Icon-only controls are labelled: send "Send", copy "Copy ID {id}", close "Close".
- **Build:** visible focus ring (2px `INK`, 2px offset) on the bar, send, suggestions and button.
- Disabled icon tiles: `disabled` on each, `aria-disabled` on the group.
- Reduced motion per §8.

---

## 10. Version 2 (next release)

Agreed on Dec 11 to follow this release. Each style gets one opening that
keeps the visitor **on the page**, instead of jumping to the messenger:

| Style | v2 adds to Opens | In short |
|---|---|---|
| **Ask bar** | **Below it** | The answer appears right under the bar |
| **Ask button** | **Small card**, with all its alignment settings | A small chat pops out beside the button |
| **Your element** | **Small card** | A small chat pops out beside the customer's element |

So v2's Opens is: Ask bar **Floating / Below it / Element**; Ask button and
Your element **Floating / Small card / Element**.

**Before building v2, decide** how much of the messenger fits in a small
on-page space: generative UI, tables, long answers, gambits, agent tools. The
direction from the review: on-page launchers should feel less like a chatbot
and more like "ask one thing, get one answer", with **Open full chat ↗** for
anything bigger. A larger call on themes is planned.

All three are working in the exploration at `/onpage/brightline` (Configuration
dropdown). Code: `WHERE`, `SideCards` in `EditorV2.tsx` (add back to
`ALLOWED` to show them), `AskModule` and `AnswerCard` in `LauncherUI.tsx`,
`PopCard` in `app/onpage/brightline/page.tsx`.

### 10.1 Ask bar · Below it

**Editor.** Opens gets a third tab: Floating / **Below it** / Element.
Tooltip adds "Below it shows the answer right under it." Background None /
Section / Dark all apply.

**On the site.** Not a chat: a question and its answer that belong to the
page (after recovery.com's "Ask a question about this center").

1. The **question stays in the bar**, with a small × to clear it (back to the suggestions).
2. While it thinks: two soft lines pulse (no spinner).
3. The answer **streams in at 40ms a word**, as plain text: no bubble, no avatar, no header.
4. **No chips while it writes.** When it's done, follow-up suggestions fade in, and **Continue in chat ↗** on the right opens the full messenger with this Q&A in it.
5. **One question, one answer.** A new question replaces the answer.
6. The answer area **eases to its new height**: 320ms `cubic-bezier(0.16, 1, 0.3, 1)`, not a step per line.
7. **Scroll:** as it grows, the page scrolls smoothly so the bar and its answer sit **centred** in the space under the site's sticky header. Taller than that space: its top stays just under the header. One eased follower (16% of the distance per frame), not a smooth-scroll per word. It **lets go** as soon as the visitor scrolls (wheel or touch).
8. Section and Dark: the answer sits inside the same panel / dark band, colours per §6.

### 10.2 Ask button · Small card

**Editor.** Opens gets **Small card**: Floating / **Small card** / Element.
Tooltip adds "Small card pops a small chat out beside it." When chosen, an
**alignment** row shows as 5 tiles, each a small drawing of the button and
where the card goes:

| Alignment | Card goes | If there's no room |
|---|---|---|
| **Auto** (default) | Right of the button; else left; else below. Mobile: below | — |
| Right | Right, top-aligned with the button | Left |
| Left | Left, top-aligned | Right |
| Top | Above, left-aligned | Below |
| Bottom | Below, left-aligned | Above |

"Room" = 340 + 30px free on that side (400 + 30 tall for Top, measured under
the site's sticky header). Below always fits: the page scrolls to show it.

**On the site.**

| Part | Spec |
|---|---|
| Card | **340 wide**, white, radius **panel** (§7), 1px hairline + soft shadow. **14px** from the button |
| Pointer | 12px square rotated 45°, white, pointing at the button: 24px from the card's top (Right/Left) or 22px from its left (Top/Bottom) |
| Anchor | Top-aligned with the button (Right/Left) so the card grows **downward** as the answer streams and never re-centres. The button never moves |
| Open | scale 0.92 → 1 + fade, **260ms `cubic-bezier(0.16, 1, 0.3, 1)`**, growing from the corner nearest the button |
| Inside | Not the messenger: header with **Open full chat ↗** and ×, the question and answer (13px, streaming), answer area up to **300 tall** then scrolls, a slim follow-up field at the bottom |
| Open full chat ↗ | Closes the card and opens the messenger with the conversation in it |
| Close | ×. **Build:** also Escape and a click outside (not in the prototype) |
| On click → Ask | The card opens with the Message already asked. Open chat: it opens with the greeting |

### 10.3 Your element · Small card

The same Small card as §10.2, opening beside the customer's element (for
example a "Is this right for my child?" link in a card). Opens gets
Floating / **Small card** / Element. Each element opens its own card; opening
one closes any other.

### 10.4 Later than v2

| Option | What it does | Where to see it |
|---|---|---|
| Inline thread (Your element) | A compact thread right under the clicked link | `/onpage/brightline` → Your element · Inline thread |
| Voice (On click) | Opens into the voice agent, if configured | after the voice agent ships |
| More opening styles | 22 ways the chat can open | `/onpage/opens` |

---

## 11. Still open

1. **Status ("Live" / "Not on your site yet")** needs the script to report which launcher IDs it found on which pages. If that can't ship, drop the status line rather than guess.
2. **Off hides the customer's own element.** Confirm clients are fine with it.

---

## 12. Where things are

```
components/onpage/EditorV2.tsx      the editor (this release)
components/onpage/OnPage.tsx        list, preview, colorsFor(), Launcher type
app/design/page.tsx                 OnPageGroup (Launcher tab); CORNERS scale
components/onpage/LauncherUI.tsx    on-site pieces: Ask bar, button, chat
app/onpage/brightline/page.tsx      every configuration on a real-looking page (local)
app/onpage/mobile/page.tsx          the same launchers on a phone (local): /onpage/mobile
app/onpage/opens/page.tsx           opening styles gallery (local)
```
