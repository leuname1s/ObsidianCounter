import { ItemView, WorkspaceLeaf, Setting, MarkdownView } from "obsidian";
import CounterPlugin from "./main";
import { VIEW_TYPE_COUNTER, COUNTER_VIEW_NAME } from "./constants";

export class CounterView extends ItemView {
    plugin: CounterPlugin;

    constructor(leaf: WorkspaceLeaf, plugin: CounterPlugin) {
        super(leaf);
        this.plugin = plugin;
    }

    getViewType(): string {
        return VIEW_TYPE_COUNTER;
    }

    getDisplayText(): string {
        return COUNTER_VIEW_NAME;
    }

    async onOpen() {
        this.display();

        // Register event listener for counter changes
        this.registerEvent(
            this.app.workspace.on("counter-changed", (filePath: string) => {
                const activePath = this.plugin.getActiveNoteFilePath();
                if (filePath === activePath) {
                    this.display();
                }
            })
        );

        // Register event listener for active leaf changes (switching notes)
        this.registerEvent(
            this.app.workspace.on("active-leaf-change", () => {
                this.display();
            })
        );
    }

    async onClose() {
        // Cleanup is handled by registerEvent
    }

    display(): void {
        const { contentEl } = this;
        contentEl.empty();

        const filePath = this.plugin.getActiveNoteFilePath();

        if (!filePath) {
            contentEl.createEl("h3", { text: "No active note" });
            return;
        }

        contentEl.createEl("h2", { text: `Counter for ${filePath}` });

        const counterValue = this.plugin.getCounter(filePath);
        contentEl.createEl("div", { text: `Current Value: ${counterValue}`, cls: "counter-value-display" });

        new Setting(contentEl)
            .setName("Increment Counter")
            .setDesc("Increase the counter by 1")
            .addButton((button) => {
                button.setButtonText("+").onClick(() => {
                    this.plugin.incrementCounterCommand();
                });
            });

        new Setting(contentEl)
            .setName("Decrement Counter")
            .setDesc("Decrease the counter by 1")
            .addButton((button) => {
                button.setButtonText("-").onClick(() => {
                    this.plugin.decrementCounterCommand();
                });
            });
    }
}
