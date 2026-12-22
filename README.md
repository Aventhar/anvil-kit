# anvil-kit

The shared foundation of the Anvil suite of Obsidian plugins. It is not a plugin.

> **Found a problem?** Report it on the plugin you were using:
> [Anvil-Layouts](https://github.com/Aventhar/anvil-layouts/issues/new/choose) or
> [Anvil-Tools](https://github.com/Aventhar/anvil-tools/issues/new/choose). This repo
> takes no issues of its own.

- **[SUITE.md](SUITE.md):** the conventions every Anvil plugin follows.
- **src/registry.ts:** how Anvil plugins find each other's APIs (`publishApi`,
  `getApi`, `onApi`).
- **src/contracts/:** each plugin's public API, as types.
- **src/palette-store.ts, src/palette.ts:** the suite's shared palette of named
  colors, kept in `Palettes/palette.json` in the Anvil folder.
- **src/sidebar.ts, src/ui/sidebar-view.ts:** the Anvil sidebar, one panel in the
  right sidebar with a section from each plugin; see [docs/SIDEBAR.md](docs/SIDEBAR.md).
  Import the panel from `src/kit/ui/sidebar-view`, not the index, so tests that stand
  in for Obsidian don't need its views.
- **src/ui/:** shared interface: the font, glyph and color pickers; questions and name
  prompts (`confirm.ts`, `pickers.ts`); settings-row parts such as color swatches, row
  actions and help icons (`fields.ts`); settings cards and the Colors list
  (`settings.ts`); viewer toolbar buttons (`toolbar.ts`); editing windows' Enter, focus
  and buttons (`windows.ts`); an editor's own window that floats rather than taking a
  full-screen space of its own (`window-float.ts`).
- **src/anvil-folder.ts:** following Anvil-Tools' Anvil folder, and moving a plugin's own
  folders with it.
- **src/paths.ts, src/vault-files.ts, src/text.ts, src/properties.ts:** paths and file
  names, writing files, plurals, and the names of the properties the suite owns.
- **src/exchange.ts, src/ui/exchange.ts:** exports and imports: the file shape every
  plugin's exports share, the Exports-first file picker, and the palette's Export and
  Import buttons.
- **src/show-links.ts, src/keep-show-links.ts:** windows, blocks with a `show:` line that draw another note's
  block: reading the link, and `keepShowLinks`, which rewrites windows' links when the
  note they show is renamed or moved.
- **styles/tokens.css:** the shared `--anvil-*` design tokens.

## Using it in a plugin

An Obsidian plugin ships as one bundled `main.js`, and its release build runs on
GitHub, where this repo isn't present. So each plugin keeps a committed copy of the
kit in `src/kit/`, written by the sync script:

```sh
npm run sync         # write the copies into every plugin listed in package.json
npm run sync:check   # exit 1 if any copy is stale
```

Import from `./src/kit` in the plugin. Never edit the copy by hand: the script
refuses to overwrite a file it didn't write.

To add a plugin, append its folder to the `sync` and `sync:check` scripts.

## Development

```sh
npm install
npm run check   # types
npm test        # unit tests
```
