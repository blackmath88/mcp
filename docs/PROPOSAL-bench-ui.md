# Proposal — bench UI: quieter banner, readable canvas, clearer specimen mapping

**Status: all six are built.** The owner picked "1, then 2+3" on 2026-11-27;
those landed as `1c28ec8` on `lab/bench-ui`. "Yes go and do the rest" followed
on 2026-11-28 and 4, 5 and 6 landed in a second commit on the same branch.
Two of them were not built as written, and the differences matter: **4** is a
tint on the existing label row and canvas frame plus an inline way back, not
the separate "Viewing: …" bar proposed below, because a new row would have
pushed the drawing down at the exact moment of the remap — the opposite of
what 1 and 2 were for. **6** keeps the strip's caption and trims the rail's
note, the reverse of what this document recommends: that recommendation was
written before 3 made the strip the picker, and the instruction belongs beside
the control that carries it. See `docs/HANDOFF.md` for what was actually done
and what the numbers came out at. The text below is the proposal as written,
kept as the record of its moment. Written from the
running dev server, station 09 `code-mode`. Your screenshot shows the rail *beside*
the drawing, so your window is **≥ 1500 px**; I measured at **1512 × 950**. The scale
numbers below move with width.

## What I measured

At 1512 px, on the `code-mode` bench:

| | now |
|---|---|
| Scroll height above the drawing | **512 px** of heading + strip + banner + label |
| Drawing starts at | y = **608** in a 950 px window |
| Drawing width | **625 px**, rendering a `0 0 1240 800` viewBox → **~50 % scale** |
| Rail beside it | 280 px, sticky |

So the thing the lab is actually about is half-size and below the fold, under four
separate layers of explanation. That is the whole of "the banner does too much
storytelling, and the canvas has to stay readable" in numbers.

Hiding the banner prose and taking the rail out of that one row (CSS only, in the
browser) gave: drawing **625 → 919 px** (+47 %, ~74 % scale), top **608 → 491**.
Nothing else changed. See `2-mock-canvas-unsqueezed.jpg`.

## The four layers above the drawing

1. kicker + `h2` — *"Is the unit of responsibility a tool call, an individual effect,
   or the whole program?"*
2. colour tile strip + caption — *"Out in the world · real servers like this step…"*
3. the dark story banner — step counter, dots, Back/Next, idea, Try this, What to notice
4. `① What the Ledger server hands the AI` + its sub-note

Two of those are headlines (1 and the banner's idea line). Two of them are the same
invitation said twice (2 and the rail's own "Out in the world" heading further down).

---

## Ranked proposals

### 1 · Dissolve the banner instead of deleting it — S
`src/lab/intro.ts` (`storyCardView`), `src/lab/view.ts`, `src/styles.css` (`.story-*`)

It is the right instinct to kill it, but it carries the only Back/Next on the page.
So move each part to where it belongs and the dark block disappears on its own:

- **Step 09 of 16 + dots + Back/Next** → into the breadcrumb bar, which already reads
  `← What is MCP? / All tools / 09 · One item, a language`. Nav lives with nav, and it
  becomes sticky, which it is not today.
- **The idea line** (*"One tool can be a whole language…"*) → it competes with the
  specimen `h2` directly above it. Keep one. My pick: keep the `h2` question (it is the
  better line) and drop the idea sentence here; it already appears on the route list
  and on the front door.
- **"Try this: Bend it to Third write fails…"** → one line beside the `Bend it` /
  `Use it` controls, 600 px lower, where those exact controls are. Right now the
  instruction and its buttons are a full screen apart.
- **"What to notice"** → reveal it *after a run*, in `③ Comes back` / `How it happened`.
  Before you run, it is a spoiler you fold away; after you run, it is the payoff.
  **Condition:** the text is written for the try-this run, not any run. Step 09's
  notice says *"Two entries stayed written"*, which is only true after the
  `Third write fails` bend. So show it only when the run matches the bend the step
  asked for, or keep it foldable with the bend named.

Net: four layers → two, and the drawing moves up ~117 px.

### 2 · Give the drawing the row to itself — S · **ship with 3, never alone**
`src/styles.css` (`.tb-maprow`, `.tb-rail` at `@media (min-width: 1500px)`)

Today ≥1500 px puts the 280 px rail *next to* the canvas, which pins the canvas at its
600 px floor. That is backwards: the extra width you earn at 1500 is spent on the rail,
not on the picture. Put the rail back under the drawing (as it already is below 1500)
and let the canvas take the full 921 px column. Keep the rail horizontal there — four
cards fit side by side at that width.

**But not on its own.** The rail sitting beside the canvas is exactly *why* picking a
specimen is visible at your width (screenshot 3): you click, and the drawing right next
to you changes. Move the rail below without proposal 3 and you import the sub-1500 bug —
you click a card and the remap happens off-screen above you. My mock hid this because
`display:none` deleted the rail rather than moving it.

So: once the top tiles pick directly (proposal 3), the picker is the colour strip
*immediately above* the drawing, and the rail underneath becomes reference — full
cards, evidence, notes — rather than the control. That ordering is the whole point.
**Ship 2 and 3 together.**

### 3 · Make picking a specimen one hop, not three — M
`src/lab/library.ts` (`examplesRowView`), `src/lab/critters/walker.ts` (`showExample`),
`src/lab/scroll.ts`

This is the interaction you like, and it currently costs three clicks and two jumps:

> tap a colour tile → page scrolls **down** to the card and flashes it → click the card
> → the drawing, now far **above**, changes → no scroll, no confirmation

Make the top tiles dispatch `SelectedExample` directly (they are already buttons with
the right id in `data-ex-target`) and bring the canvas into view. One tap: tile →
drawing becomes that server.

Also extend `scrollToCanvasOnPick` to the bench's `.tb-mapcol` — and **at every width**,
not only below 1500. Today it is gated on `(max-width: 1300px)` and only targets the
library page's `.lib-canvas-col`. With proposal 2 the rail is below the drawing at all
widths, so a card click always needs to bring the canvas back.

**Constraint:** `.ex-tiles` carries `data-perch` — it is the critters' ground. Changing
what the tiles *do* keeps the strip, so the perch is safe. If the strip ever goes, the
critters need the `.tb-mapcol` top edge or the `groundView` strip instead.

### 4 · Make "you are looking at someone else's server" unmissable — S
`src/lab/toolbench.ts` (`mapRowView` / `stepLabel`), `src/lab/library.ts`
(`exampleRailView`), `src/styles.css` (`.lib-mini.picked`)

The remap *works* — heading, lit slots, footer label and the `tools/list` badge all
change. The problem is that it looks like the same page. Add one state bar on the
canvas frame:

> **Viewing: Octopus Protocol** · drawn from its own page · **✕ back to the Ledger server**

Today the only way back is a plain `Back to this step's server` button at the bottom of
the rail. Also strengthen `.lib-mini.picked` — a thin border is too quiet for "this is
what the whole drawing is showing".

### 5 · Depth: animate the remap, surface "Where the picture simplifies" — M
`src/lab/mcpmap.ts`, `src/styles.css`

Two cheap wins for "depth of presentation":

- When the map swaps, transition slot opacity/fill over ~250 ms (respect
  `prefers-reduced-motion`). Seeing *Compute* and *Sequence* go dark while *Act* lights
  up teaches the comparison. An instant swap reads as a page change.
- `Where the picture simplifies · 2` is the most honest thing on the page and it sits
  folded, below the drawing. Make it a count badge on the canvas frame itself.

### 6 · Trim the duplicate invitation — S
`src/lab/library.ts` (`examplesRowView` caption, `exampleRailView` note)

Two captions say the same thing in different words:

- strip: *"Out in the world · real servers like this step. Tap one for its card further
  down, or tap a critter."*
- rail: *"Real servers like this step. Pick one and the drawing becomes that server, as
  its own page describes it."*

With proposal 3 the first one becomes wrong anyway (no card "further down" to go to).
Keep one sentence — the rail's, which actually names the effect — and let the strip be
the wordless colour band it already looks like.

---

## What I would do first

**1 first, on its own.** It is the thing you asked for, it is self-contained, and it
moves the drawing up ~117 px with no risk to the interaction.

**Then 2 + 3 as one change.** Together they widen the drawing to 919 px *and* keep the
pick visible, by making the strip above the drawing the picker. Shipping 2 without 3
would break what you like about this page — see the warning under item 2.

4 goes with them if there is room. 5 is polish once the layout has settled.

## Not covered

- Phone and tablet widths. Everything above was read at 1512 px; the stacked layout
  below 1500 needs its own pass.
- Dark mode.
- **Test impact, checked.** `src/lab/story.test.ts` asserts nothing about the story
  card. One test in `src/lab/scene.test.ts` (~lines 735–751) does:
  `Step 01 of 16 · 1 · A read`, `Step 02 of 16 · 1 · A read`, the button name
  `Next: Filesystem`, and `/hands back a page/` — the idea line. Moving the counter and
  Back/Next to the breadcrumb keeps the first three if the strings are unchanged;
  dropping the idea line breaks the fourth. One test to update, not a rewrite.
