# The Anvil suite: conventions

Every Anvil plugin should feel like part of one set: the same look, the same voice,
the same habits. And the plugins should work together through published contracts,
never through each other's internals. This document is how. Anvil-Layouts is the
reference plugin: when this page is silent, do what it does. When a plugin needs a
pattern Anvil-Layouts lacks, add it here and to Anvil-Layouts together.

## Names

| Thing | Pattern | Anvil-Layouts |
|---|---|---|
| Display name | `Anvil-<Thing>`, plain hyphen | Anvil-Layouts |
| Plugin id, repo, folder | `anvil-<thing>` | `anvil-layouts` |
| Root CSS class | `.anvil-<thing>` | `.anvil-layouts` |
| Class prefix, two letters | `<xx>-` | `al-` |
| Private CSS variables | `--<xx>-*` | `--al-indent` |
| Data attributes | `data-<xx>-*` | `data-al-…` |
| Code block language | `anvil-<thing>` | `anvil-layouts` |
| View types | `anvil-<thing>-<view>` | `anvil-layouts-editor` |
| Shared tokens | `--anvil-*`, from anvil-kit only | |

Claimed class prefixes: `al` Anvil-Layouts, `at` Anvil-Tools, `lm` Anvil-Landmarks, `ac` Anvil-Chronicles, `ad` Anvil-Data. Claim one here before
using it.

## Look

- **Colors come from the theme, always.** Use Obsidian's variables, through the
  `--anvil-*` roles where one fits. A hard-coded color in a plugin's own interface is
  a bug: it breaks in someone's theme.
- **Spacing, corners and interface text use the `--anvil-*` tokens** (styles/tokens.css).
  A plugin opts in by putting these two lines in its styles.css and running
  `npm run sync` in anvil-kit:

  ```css
  /* anvil-kit:tokens:start */
  /* anvil-kit:tokens:end */
  ```

  Move rules onto tokens as they are touched. Converting everything at once only
  risks visual changes nobody asked for.
- **Tokens style the plugin's own interface, never the user's content.** Whatever a
  plugin draws from the user's data must look the same in a vault with a different
  theme, so a layout's own appearance travels in its JSON.
- **Every selector is scoped** to the plugin's root class or its prefix. Nothing
  restyles Obsidian, the theme or another plugin.
- **Icons are Lucide**, through `setIcon`. One ribbon icon per plugin at most.
- **Touch works.** `isDesktopOnly` is false across the suite. Anything revealed on
  hover also has a `@media (hover: none)` rule, and an invisible control can't be
  tapped.
- **Pop-out windows work.** Use `el.doc` and `el.win`, `activeDocument`, and
  `instanceOf`, never the global `document`, `window` or `instanceof` on DOM types.
- **Windows don't lose work.** A window that edits something and has a Save asks
  before closing with changes not saved (its X, Escape or a click outside): Save,
  Discard or Keep editing. Use the kit's `guardUnsaved` (`src/ui/unsaved.ts`); its
  Cancel and Save call `leave()` first, so they close without asking. A window of one
  field, a question, a picker or an import's choices doesn't ask.

## Voice

- **Sentence case** for commands, settings, buttons and headings. Commands start with
  a verb and don't repeat the plugin's name: Obsidian shows it already.
- **An ellipsis means a dialog follows**, on buttons only: "Import…", "Export…".
  Command names never end in one.
- **Rows of things you made** (units, layouts, glyphs, colors, calendars) end in icon
  buttons with tooltips, always in this order: **Edit** (pencil), **Duplicate** (copy),
  **Export** (download), **Delete** (trash-2), using `addRowActions` (`src/ui/fields.ts`).
  A row offers only those that make sense. Delete asks first, with the kit's
  `confirmDelete` ("Delete Forest?"), never `window.confirm`. A dialog for a new one is
  titled "New terrain"; for one that exists, "Edit Forest".
- **Windows**: Cancel sits before the main button, at the end; Enter takes the main
  button, unless it loses something, when focus starts on Cancel. A window that asks a
  name uses `askText` (`src/ui/pickers.ts`), which says what's wrong in the window.
- **Words for the same thing are the same everywhere**: a *picture* (never image),
  a *style* (never look), *Export* and *Import…*, *Colors* for the palette.
- **U.S. English**: color, gray, center, meter, afterward, anymore. "Couldn't", not
  "Could not". Counts are real plurals ("1 layout", "3 layouts"), never "layout(s)".
- **Notices say what happened, then what to do.** "Nothing to fold: this note has no
  layout block." An error says what went wrong in the user's terms, never a stack.
  Only notices that can appear out of context start with the plugin's name.
- **Settings tabs are declarative** (`getSettingDefinitions`), grouped under short
  headings, with no top-level heading naming the plugin, each group a card
  (`asCards`, `src/ui/settings.ts`). Descriptions say what changes, not how it works
  inside. Groups come in one order in every plugin: the things you make first, then
  how the plugin behaves, then how it looks (styles), then **Colors**
  (`paletteListDefinition`), **Note properties**, **Samples**, and **Files** last. A
  list of things you can take elsewhere ends with an "Export and import …" row:
  Export, then Import….
- **A field that renames something is taken when it's left**, not while it's typed
  (`addCommitText`, `src/ui/fields.ts`): property names, prefixes, folders.
- **Note properties works the same in every plugin.** *Since anvil-kit 1.18.0.* A plugin
  that reads properties of its own lists them with `notePropertyItems`
  (`src/ui/note-properties.ts`): **Prefix**, a row for each property, then **Notes with an
  old name**. A row holds one name, and is blank, with the default in gray, until the
  person gives the property a name of its own; blank again gives back the default. The
  prefix is the same: blank, with `anv-` in gray, means `anv-`, never no prefix
  (`cleanPrefix`), in what's typed and in settings saved before. A name
  that isn't one, or that another of the plugin's properties has, is refused under the
  row. The name a property had is kept and still read, without being shown, and a
  "Rename old … properties" command (`offerRenameOld`) gives notes and bases the names in
  use, after asking. Anvil-Landmarks is the model.
- **Help sits beside the field it explains**, as Anvil-Layouts' help icons do.

## Data

- **Settings carry `dataVersion`** and a `migrateData` step, and warn when written by a
  newer version, as Anvil-Layouts does.
- **Settings follow other devices.** Implement `onExternalSettingsChange`: reload and
  migrate, so Sync never has an older copy overwrite a newer one.
- **Notes change only through `vault.process`, `processFrontMatter` or the Editor,**
  re-reading inside the callback. Never `vault.modify` with text read earlier.
  A note open in an editor may hold typing not yet saved, so change it through the
  editor, replacing only the text that differs: use the kit's `processNote`
  (src/notes.ts) in place of `vault.process`, which would lose that typing.
- **Shared file formats are versioned** (`schemaVersion`, `format`), and an importer
  never silently replaces what the user has.
- **What a user sets up can go to another vault.** *Since anvil-kit 1.15.0.* Every
  list or set of settings a user builds by hand (styles, rules, names, colors,
  calendars) has Export and Import. An export is a file in `Exports` made with
  `exportAs` (`src/ui/exchange.ts`), tagged with its kind and format version
  (`packExchange`, `src/exchange.ts`); an import is chosen with `importAs`, which lists
  the Exports folder's files first and refuses a file of another kind or a newer
  format. Importing adds: a thing whose name is taken comes in as "Name (imported)"
  (`importedName`), and the same thing again is skipped. A single set of settings that
  can only be replaced asks first (`askConfirm`). The palette's buttons are the kit's
  (`paletteExchangeButtons`), under every Colors list.
- **A window is a block with a `show:` line** linking to another note's block, such as
  `show: "[[The Reach#The whole history]]"`, drawn there without copying it. *Since
  anvil-kit 1.16.0.* Read the line with `readShowLink` and call `keepShowLinks` with the
  plugin's block languages, so windows follow a renamed note (`src/show-links.ts`, `src/keep-show-links.ts`).
  A window has no pencil; its block is changed in its own note.
- **Files a plugin makes live under one Anvil folder,** `Anvil` unless the user sets
  another, each kind in a subfolder named for it. The names are `ANVIL_SUBFOLDERS` in
  `src/folders.ts`: `Backups`, `Calendars`, `Dictionary`, `Drawings`, `Exports`, `Fonts`, `Images`,
  `Palettes`, `Raster`, `Samples` and `Vectors`. Each plugin's samples sit in a folder
  of their own in `Samples` ("Anvil-Layouts Examples"), and only that folder moves with
  the plugin. Pictures used as glyphs and icons go in `Vectors`
  (SVG) or `Raster` (PNG, JPEG, GIF, WebP, AVIF, BMP: `RASTER_EXTENSIONS` in
  `src/pictures.ts`). Every plugin's exports go in `Exports`, and backups of files it
  rewrites in `Backups`, named after the file they keep (`word-list-bak01.md`). A new kind of file gets a new
  subfolder, added there. A file the user placed somewhere else stays there.
- **Anvil-Tools owns the Anvil folder setting.** Every other plugin shows the folder
  too, with a checkbox, on by default: **Use Anvil folder location from Anvil-Tools
  settings**. On, it uses Anvil-Tools' folder (`AnvilToolsApi.anvilFolder()`), and
  changing the folder in its own settings changes Anvil-Tools' (`setAnvilFolder()`),
  so it can be set from any plugin. Off, the plugin keeps a folder of its own. The
  checkbox is grayed out while Anvil-Tools is missing, off or too old; the plugin then
  goes on using the folder it last had. When the folder changes, each plugin moves
  the files it made itself (`onAnvilFolderChanged`), never another plugin's.
- **One palette for the suite.** *Since anvil-kit 1.4.0.* The named colors a user
  keeps are shared by every Anvil plugin, so a color named in Anvil-Layouts can be
  picked in Anvil-Landmarks, and changing it changes both.
  - **Kept in a file, not in a plugin's settings**: `Palettes/palette.json` in the
    Anvil folder, read and written only through the kit (`PaletteStore` in
    `src/palette-store.ts`; the file format and references in `src/palette.ts`). No plugin
    owns it, and none is needed for it: it works with any mix of Anvil plugins, syncs
    with the vault, and outlives any one plugin. Its format:
    `{ "format": 1, "colors": [{ "id": "deep-ink", "name": "Deep ink", "value": "#223344" }] }`.
    The id is stable, so renaming a color changes no reference to it.
  - **Written with `vault.process`**, re-reading inside the callback, so two plugins
    saving at once don't lose each other's change. Each plugin watches the file and
    redraws what uses the palette when it changes, wherever the change came from.
  - **Referenced as a CSS variable with the color as its fallback**:
    `var(--anvil-color-deep-ink, #223344)`, the way Anvil-Layouts started it. The kit
    defines the `--anvil-color-*` variables on every window, once, from the file. The
    fallback is what travels: an export shows the color it was made with in a vault
    without that palette, and importing it there adds the color back. Fallbacks can
    lag behind a change until their owner next writes them; they're only drawn when
    the palette doesn't have the color.
  - **Deleting a color never changes a look**: every reference keeps its fallback,
    and each plugin writes the value in place of the variable in its own data when it
    next tidies (Anvil-Layouts at once, as it does today).
  - **The picker is the kit's** (`ColorPickerModal` in `src/ui/color-picker.ts`): one
    color field for the suite, with the palette's swatches and saving the color
    being picked to the palette. `drawPaletteRow` draws one entry for a settings
    list, to rename, recolor or delete it.
  - **Moving the Anvil folder** moves the palette with it: the first plugin to notice
    moves the file, and the others find it already there. A plugin given an Anvil
    folder of its own (the checkbox off) has a palette of its own, and its setting
    says so.
- **Fonts belong to Anvil-Tools.** Its Import fonts tool imports, keeps and registers them;
  other plugins name fonts by family and list what is installed through
  `AnvilToolsApi.fonts()`, drawing a missing one in a fallback font. A plugin holding
  font files (from an older version, or an old export) hands them over with
  `AnvilToolsApi.installFonts()`.
- **Picture frames are drawn one way.** *Since anvil-kit 1.8.0.* A picture used as a
  box's border (an Anvil-Layouts block, an Anvil-Landmarks scene's box) goes through
  `pictureFrameCss` in `src/frames.ts`: the same slice (30, or a share such as 33%),
  width (24px) and edge repeats (stretch, repeat, round, space), and a box with no
  border of its own given an invisible one to draw in.

## Working together

- **Talk through the registry.** A plugin publishes its API with `publishApi` and
  reaches another's with `onApi` or `getApi` (anvil-kit's src/registry.ts). Never read
  another plugin's object through `app.plugins`, its DOM, or its data.json.
- **Contracts live in anvil-kit**, in `src/contracts/<thing>.ts`, so a plugin can depend
  on another's API without depending on its repo. Anvil-Chronicles' (since kit 1.15.0)
  gives dates in the vault's calendars: Anvil-Layouts shows a property as a date in
  one, and Anvil-Landmarks says when a journey arrives.
- **Versioning:** adding a method keeps `apiVersion`; removing or changing one raises
  it. Callers test for a newer method before calling it, and keep working, with less,
  when the other plugin is missing or disabled.
- **One owner per job.** When two plugins could both do something (folding properties
  on open, say), one owns it and the other defers to it through the registry, so the
  user never sees it happen twice.
- **Code block languages and view types are never shared**: each belongs to one plugin.
- **Shared interface lives in anvil-kit** too, in `src/ui/`, when two plugins offer the
  same choice: the font picker (`FontPickerModal`) is one, and the color picker
  (`ColorPickerModal`), with the suite's palette, is another (see Data). Their styles
  ship with the tokens, under `anvil-` class names. The shared parts, by file:
  - `src/ui/fields.ts`: color swatch (alone, or beside a text field:
    `addColorTextField`), reset, font and picture buttons, row actions, "Desktop only"
    badge, help icon and window, text taken when left.
  - `src/ui/settings.ts`: cards, the Colors list, a newer-version warning, classes
    for a row that can't be used now or has a problem.
  - `src/ui/confirm.ts`, `src/ui/pickers.ts`: questions, names, files and folders.
  - `src/ui/windows.ts`: an editing window's end (`editForm`: problem line, Cancel and
    the main button, Enter, first field focused, unsaved question), or its parts
    (`enterSubmits`, `focusFirst`).
  - `src/ui/toolbar.ts`: a viewer's toolbar buttons (`toolButton`) and where the
    toolbar sits (`ToolbarPlace`).
  - `src/ui/window-float.ts`: an editor opened in a window of its own
    (`openFloatingOverFullScreen`), kept a floating window when Obsidian is full
    screen on macOS.
  - `src/anvil-folder.ts`: following Anvil-Tools' folder, and moving a plugin's own
    folders with it.
  - `src/paths.ts`, `src/vault-files.ts`, `src/text.ts`: paths, writing files, plurals,
    lists of names ("A, B and C"), file sizes.

## Repo and release

Each plugin repo copies Anvil-Layouts':
- `eslint.config.mjs` (eslint-plugin-obsidianmd), `stylelint.config.mjs`, and the
  tsconfig `lib`, so local lint matches the community review's scan;
- vitest with the `test/support/obsidian.ts` stand-in;
- esbuild config with the license banner;
- `version-bump.mjs`, `.npmrc` (`tag-version-prefix=""`), and the release workflow
  (bare-version tags, a draft release, build attestations);
- README, CONTRIBUTING.md and DESIGN.md laid out the same way.

`src/kit/` in each plugin is generated: change anvil-kit, then run its `npm run sync`.
Run `npm run sync:check` before a plugin release to catch a stale copy.
