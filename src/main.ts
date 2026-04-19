import { App, Editor, MarkdownView, Plugin, Workspace, EventRef } from 'obsidian';
import { DEFAULT_SETTINGS, CounterPluginSettings, CounterSettingTab } from "./settings";
import { VIEW_TYPE_COUNTER } from "./constants";
import { CounterView } from "./counter-view";

declare module "obsidian" {
    interface Workspace {
        on(name: "counter-changed", callback: (filePath: string) => any, ctx?: any): EventRef;
        trigger(name: "counter-changed", filePath: string): void;
    }
}

export default class CounterPlugin extends Plugin {
    settings: CounterPluginSettings;

    async onload() {
        await this.loadSettings();

        this.addSettingTab(new CounterSettingTab(this.app, this));

        // Register the custom view
        this.registerView(
            VIEW_TYPE_COUNTER,
            (leaf) => new CounterView(leaf, this)
        );

        // Command to open the counter view
        this.addCommand({
            id: 'open-counter-view',
            name: 'Open Counter View',
            callback: () => {
                this.activateView();
            }
        });

        // Shortcuts (+1)
        this.addCommand({
            id: 'increment-note-counter',
            name: 'Increment Note Counter (+1)',
            hotkeys: [{ modifiers: ["Mod"], key: "]" }],
            checkCallback: (checking: boolean) => {
                const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
                if (markdownView) {
                    if (!checking) this.incrementCounterCommand(1);
                    return true;
                }
                return false;
            }
        });

        this.addCommand({
            id: 'decrement-note-counter',
            name: 'Decrement Note Counter (-1)',
            hotkeys: [{ modifiers: ["Mod"], key: "[" }],
            checkCallback: (checking: boolean) => {
                const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
                if (markdownView) {
                    if (!checking) this.decrementCounterCommand(1);
                    return true;
                }
                return false;
            }
        });

        // Shortcuts (+10)
        this.addCommand({
            id: 'increment-note-counter-10',
            name: 'Increment Note Counter (+10)',
            hotkeys: [{ modifiers: ["Mod", "Shift"], key: "]" }],
            checkCallback: (checking: boolean) => {
                const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
                if (markdownView) {
                    if (!checking) this.incrementCounterCommand(10);
                    return true;
                }
                return false;
            }
        });

        this.addCommand({
            id: 'decrement-note-counter-10',
            name: 'Decrement Note Counter (-10)',
            hotkeys: [{ modifiers: ["Mod", "Shift"], key: "[" }],
            checkCallback: (checking: boolean) => {
                const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
                if (markdownView) {
                    if (!checking) this.decrementCounterCommand(10);
                    return true;
                }
                return false;
            }
        });
    }

    onunload() {
        this.app.workspace.detachLeavesOfType(VIEW_TYPE_COUNTER);
    }

    async activateView() {
        let leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE_COUNTER)[0];
        if (!leaf) {
            const rightLeaf = this.app.workspace.getRightLeaf(false);
            if (rightLeaf) {
                await rightLeaf.setViewState({ type: VIEW_TYPE_COUNTER, active: true });
                leaf = rightLeaf;
            }
        }
        if (leaf) this.app.workspace.revealLeaf(leaf);
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<CounterPluginSettings>);
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }

    getActiveNoteFilePath(): string | null {
        const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
        return markdownView && markdownView.file ? markdownView.file.path : null;
    }

    getCounter(filePath: string): number {
        return this.settings.counters[filePath] || 0;
    }

    getCounterName(filePath: string): string {
        if (this.settings.customNames[filePath]) {
            return this.settings.customNames[filePath];
        }
        const fileName = filePath.split('/').pop() || filePath;
        return fileName.endsWith('.md') ? fileName.slice(0, -3) : fileName;
    }

    async setCounter(filePath: string, value: number) {
        this.settings.counters[filePath] = value;
        await this.saveSettings();
        this.app.workspace.trigger("counter-changed", filePath);
    }

    async setCounterName(filePath: string, name: string) {
        this.settings.customNames[filePath] = name;
        await this.saveSettings();
        this.app.workspace.trigger("counter-changed", filePath);
    }

    async incrementCounterCommand(step: number = 1) {
        const filePath = this.getActiveNoteFilePath();
        if (filePath) {
            await this.setCounter(filePath, this.getCounter(filePath) + step);
        }
    }

    async decrementCounterCommand(step: number = 1) {
        const filePath = this.getActiveNoteFilePath();
        if (filePath) {
            await this.setCounter(filePath, this.getCounter(filePath) - step);
        }
    }
}
