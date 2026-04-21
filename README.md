# Note Counter

A persistent counter plugin for Obsidian. Keep track of specific counts for every note in your vault with an easy-to-use, draggable interface.

## Features

- **Persistent Counters:** Each note maintains its own unique counter value, saved automatically.
- **Dedicated Counter View:** Open a draggable and resizable counter window (right sidebar by default) for the active note.
- **Customizable Names:** Rename your counters by double-clicking the title in the counter view.
- **Easy Interaction:**
  - **Click:** Use the `+` and `-` buttons to increase/decrease the count.
  - **Ctrl/Cmd + Click:** Increase/decrease the count by 10.
- **Keyboard Shortcuts:**
  - `Mod + ]`: Increment counter (+1)
  - `Mod + [`: Decrement counter (-1)
  - `Mod + Shift + ]`: Increment counter (+10)
  - `Mod + Shift + [`: Decrement counter (-10)

## How to use

1.  Open any note.
2.  Use the command palette (`Ctrl/Cmd + P`) and search for **"Open Counter View"**.
3.  The counter view will appear. If you switch notes, the counter view automatically updates to show the counter for the newly active note.
4.  Double-click the counter title to set a custom name for the note's counter.
5.  Use the `+` or `-` buttons, keyboard shortcuts, or Ctrl/Cmd + click to adjust the counter.

## Development

- Run `npm install` to install dependencies.
- Run `npm run build` to compile the plugin (`main.ts` → `main.js`).
- To test: Copy `main.js`, `manifest.json`, and `styles.css` to `<Vault>/.obsidian/plugins/note-counter/`.
- Reload Obsidian and enable the plugin in **Settings → Community plugins**.
