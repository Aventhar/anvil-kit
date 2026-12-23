# The Anvil sidebar: design note

Status: approved 2026-12-19 (decisions at the end). Released 2026-12-19 in kit 1.9.0,
with the Scene section in Anvil-Landmarks 1.1.0, the Layout section in Anvil-Layouts 2.4.0,
and This note and Vault in Anvil-Tools 1.7.0. The Properties row, the Layout section's
"Not shown" warning and the live Vault rows followed (see "Built after the first release").

One panel in Obsidian's right sidebar, shared by every Anvil plugin installed. It follows the
note you're looking at and shows what each plugin can do with that note. With one plugin
installed, you see only that plugin's part. With all three, you see all three, in one place.

It grows out of Anvil-Landmarks' scene sidebar, which becomes the panel's Landmarks section.

## What you see

A panel titled **Anvil**, with the open note's name at the top. Under it, one section per
plugin that has something to say about this note, each with a heading you can fold:

```
Anvil                                   ⋯
Port Halloway
▾ Scene                          (Landmarks)
    Scene  [The Ashen Reach ▾]
    View · Layers · Measure · Study · Tours · Landmarks
▾ Layout                         (Layouts)
    Uses  [Encyclopedia entry ▾]   Edit layout
    Fill in…    Not shown: "heading"
▾ This note                      (Tools)
    Properties  [Fold] [Show hidden]
    Note view   Reading, locked  [Unlock]
    Glyphs in this note: :sword: ×3, =1= ×2
▸ Vault                          (Tools)
    Last backup 2 hours ago  [Back up now]
```

- **It follows the active note.** Switch notes and the panel switches with it, as the scene
  sidebar does today. Every installed plugin's heading is always in sight: a section with
  nothing for the note says so in one line under its heading ("Nothing from Landmarks for
  this note."), so you can see what's installed and drag the headings into order.
- **Folded or open is remembered** per section, for every note alike.
- **A gear at the right of each heading** opens its plugin's settings (`openPluginSettings`,
  src/ui/settings.ts), as does the heading's right-click menu. Opening a plugin's tab isn't
  in Obsidian's public API, so the gear is left out where `app.setting` isn't there.
- **Order:** Scene, Layout, This note, Vault. The more particular to this note a section is,
  the higher it sits. Fixed, not a setting.
- **No note open** (a canvas, a graph, an empty tab): a short line saying the panel follows
  notes, plus the Vault section.
- **Its tab is always there:** while any Anvil plugin is installed, the panel's anvil icon
  sits among the right sidebar's tabs, made at startup without being brought forward.
  Closing it puts it straight back, and it survives one plugin handing the panel to
  another; two are never kept.
- **Opening it:** a ribbon icon and a command, **Show Anvil sidebar**, from any Anvil plugin.
  Landmarks' toolbar sidebar button and its **Show scene sidebar** command open the panel
  with the Scene section unfolded.

## The sections

### Scene (Anvil-Landmarks)

Everything the scene sidebar has today, unchanged: the scene picker, View, Layers, Measure,
Study, Tours and Landmarks. It shows for a note with a scene in it (or a note landmark,
which shows its scene). Nothing is lost or moved, so the Landmarks manual barely changes.

### Layout (Anvil-Layouts)

Shows for a note with a layout block.

- **Uses:** the note's layout, with a menu to switch it (several blocks: one row each).
- **Edit layout:** opens the layout editor on it.
- **Fill in…:** the same form as the Fill in button on the block.
- **Not shown:** text in the note under a name its layout has no block for (often left by a
  rename the note wasn't updated for), named here. See "Built after the first release".

For a note without a layout block: **Add a layout**, which adds one at the end of the note.

### This note (Anvil-Tools)

Shows for any note, but each row only when its tool is turned on.

- **Fold properties:** fold or unfold this note's properties now; whether this note has its own
  fold rule.
- **Hidden properties:** show this note's hidden properties, or hide them again.
- **Note view:** the view this note opens in, and its lock, with **Lock** or **Unlock**.
- **Inline glyphs:** the glyphs used in this note, with a count, each opening its glyph.
- **Tab tidy:** nothing per note; left out.

### Vault (Anvil-Tools)

Shows always, folded at first, each row only when its tool is on.

- **Vault backup:** last backup, next one, **Back up now** (Desktop only, as the tool is).
- **Trash manager:** **Open trash**, with how many items are in it.
- **Spelling list:** **Open list** (Desktop only, as the tool is).

## How it works

### One panel, many owners

Obsidian lets only one plugin register a given kind of panel. So the kit decides which Anvil
plugin hosts the panel, and every Anvil plugin adds its sections through the suite registry
the plugins already use to find each other.

- **The host** is the first Anvil plugin to load. It registers the panel and draws its frame:
  title, note name, section headings, folding, order.
- **Sections** are given by each plugin: a title, where it goes in the order, whether it has
  anything for this note, and how to draw itself. The host calls them; it knows nothing about
  scenes, layouts or properties.
- **Handing over:** when the host plugin is turned off, the panel is closed and the next Anvil
  plugin still loaded takes over and reopens it in the same place. Obsidian saves the panel
  by its kind, which stays the same whoever hosts it, so it also comes back after a restart.
- **Mixed versions:** each plugin bundles its own copy of the kit, so the host may come from
  an older or newer kit than a section. The section contract gets its own registry key, and
  only gains optional parts; a host skips what it doesn't know. The same rule as today's
  plugin APIs.

### What changes in each repo

1. **anvil-kit 1.9.0:** the panel, the host handover, the section contract, folding and order.
   Tests for the handover and for mixed versions.
2. **Anvil-Landmarks 1.1.0:** its scene sidebar becomes the Scene section. The old panel kind
   is kept for one release, so a workspace saved with it opens the new panel instead of a
   blank one. The **Show scene sidebar** command stays.
3. **Anvil-Layouts 2.4.0:** the Layout section.
4. **Anvil-Tools 1.7.0:** the This note and Vault sections.

Landmarks goes first, alone: its section is the existing sidebar, so it proves the host and
the handover with nothing new for users to learn. Layouts and Tools follow, in either order.
Each plugin works with or without the others at every step.

### Phones and tablets

The panel works on phones and tablets as the scene sidebar does today: it opens from the
right. Rows for Desktop only tools say so and are hidden there.

### Settings

None at first: it follows the note and remembers folding. Each plugin's settings tab gets one
line pointing to the panel, so people find it.

## Decisions (2026-12-19)

1. **Order:** fixed: Scene, Layout, This note, Vault.
2. **Vault section:** included, folded at first, at the bottom.
3. **Name:** "Anvil".
4. **Layouts' Uses menu:** switches the note's layout, rewriting its block.
5. **First round:** kit 1.9.0 and Anvil-Landmarks 1.1.0 (the scene sidebar moves into the
   panel); Anvil-Layouts and Anvil-Tools follow.

## Built after the first release

- **Properties row** in This note: Anvil-Tools' Fold properties gained `isFolded`,
  `toggle` and `reasonFor`, so the row shows whether the note's properties are folded,
  why they fold or not as it opens (its own property, a layout kept open, or the
  rules), and **Fold** / **Unfold**. A fold made by clicking the note's own Properties
  heading shows at once (see Polish, below).
- **Not shown** in the Layout section, in place of "Out of date": renames are only
  known while a layout is saved, so a note can't be checked for them later. What can be
  checked is text under a name the layout (or a layout it nests) has no block for,
  which isn't shown; the row names it. No **Update**: which block it should become
  can't be known. The block list's order and property comments, which the editor
  offers to tidy on save, aren't flagged: they're cosmetic, and notes written by hand
  would all be flagged. Drawn again when a layout is saved.
- **Polish (2026-12-20):** the Properties row watches the note's properties (a
  MutationObserver on their class, `watchFold`), so a fold made with their own heading
  shows at once, and draws again when the note switches between Reading and editing.
  Inline glyphs shows each glyph drawn as it appears, with its count, as a button
  opening that glyph's settings; the row is drawn again when they close. The Layout
  section offers **Add a layout** for a note with no block: the chosen layout's block,
  written as the Insert layout block command writes it (`src/insert-block.ts`), added at
  the end of the note.
- **Vault**: the backup's time is told again each minute, and the trash counted again
  half a second after files are deleted or created and when the trash dialog closes,
  with a quick count that reads no sizes.
