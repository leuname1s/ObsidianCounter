import { ItemView, WorkspaceLeaf, ButtonComponent, Workspace, App, MarkdownView } from "obsidian";
import CounterPlugin from "./main";
import { VIEW_TYPE_COUNTER, COUNTER_VIEW_NAME } from "./constants";

export class CounterView extends ItemView {
    plugin: CounterPlugin;
    currentFilePath: string | null = null; // Store the current file path being tracked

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
                // Only re-render if the active leaf is NOT this counter view itself
                if (this.app.workspace.activeLeaf !== this.leaf) {
                    this.currentFilePath = this.plugin.getActiveNoteFilePath(); // Update tracked file path
                    this.display();
                }
            })
        );
    }

    async onClose() {
        // Cleanup is handled by registerEvent
    }

    display(): void {
        const { contentEl } = this;
        contentEl.empty();

        const filePath = this.currentFilePath || this.plugin.getActiveNoteFilePath();
        
        if (!filePath) {
            contentEl.createDiv({ cls: "counter-no-note" }, (el) => {
                el.createEl("h3", { text: "No active note" });
            });
            return;
        }
        
        if (this.currentFilePath !== filePath) {
            this.currentFilePath = filePath;
        }

        // Header with double-click to rename
        contentEl.createDiv({ cls: "counter-header" }, (el) => {
            el.setCssStyles({ textAlign: "center", cursor: "pointer", marginBottom: "5px" });
            
            const counterName = this.plugin.getCounterName(filePath);
            const header = el.createEl("h1", { text: counterName }); // Bigger font (h1)

            header.addEventListener("dblclick", () => {
                const input = el.createEl("input", { type: "text", value: counterName });
                input.setCssStyles({ width: "100%", textAlign: "center", fontSize: "1.5em" });
                header.hide();
                input.focus();
                input.select();

                const finishRename = async () => {
                    const newName = input.value.trim();
                    if (newName) {
                        await this.plugin.setCounterName(filePath, newName);
                    }
                    header.show();
                    input.remove();
                };

                input.addEventListener("blur", finishRename);
                input.addEventListener("keydown", (e) => {
                    if (e.key === "Enter") {
                        finishRename();
                    }
                });
            });
        });

        const counterValue = this.plugin.getCounter(filePath);

        // Box container for counter and buttons
        const boxContainer = contentEl.createDiv({ cls: "counter-box" });
        boxContainer.setCssStyles({
            border: "1px solid var(--background-modifier-border)",
            padding: "15px",
            borderRadius: "8px",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: "15px",
            marginTop: "5px"
        });
        
        // Decrement button
        const decBtn = new ButtonComponent(boxContainer)
            .setButtonText("-")
            .setTooltip("Decrease counter (Ctrl+Click for -10)")
            .setCta()
            .onClick(async (evt) => {
                const step = evt.ctrlKey || evt.metaKey ? 10 : 1;
                await this.ensureNoteIsActiveAndExecute(filePath, async () => {
                    await this.plugin.setCounter(filePath, this.plugin.getCounter(filePath) - step);
                });
            });
        decBtn.buttonEl.setCssStyles({ 
            fontSize: "2em", 
            padding: "10px", 
            fontWeight: "bold",
            width: "50px", 
            height: "50px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
        });

        // Value display - fixed width for 4 digits (8888)
        boxContainer.createEl("span", { 
            text: `${counterValue}`,
            cls: "counter-value"
        }).setCssStyles({
            fontSize: "3em",
            fontWeight: "bold",
            width: "3ch", // Fixed width to prevent movement
            textAlign: "center"
        });

        // Increment button
        const incBtn = new ButtonComponent(boxContainer)
            .setButtonText("+")
            .setTooltip("Increase counter (Ctrl+Click for +10)")
            .setCta()
            .onClick(async (evt) => {
                const step = evt.ctrlKey || evt.metaKey ? 10 : 1;
                await this.ensureNoteIsActiveAndExecute(filePath, async () => {
                    await this.plugin.setCounter(filePath, this.plugin.getCounter(filePath) + step);
                });
            });
        incBtn.buttonEl.setCssStyles({ 
            fontSize: "2em", 
            padding: "10px", 
            fontWeight: "bold",
            width: "50px", 
            height: "50px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
        });
    }

    // Helper to ensure the note is active before executing an action
    private async ensureNoteIsActiveAndExecute(filePath: string, action: () => Promise<void>) {
        const leafForPath = this.findLeafForPath(filePath);
        if (leafForPath) {
            // Activate the leaf for the file path
            this.app.workspace.setActiveLeaf(leafForPath, { focus: true });
            // Wait a tick for Obsidian to process the leaf activation and update active views
            await Promise.resolve(); // Simple way to yield control

            // Now execute the action
            await action();
        } else {
            // If leaf not found, try to proceed without activating, which might fail.
            await action();
        }
    }

    // Helper to find a leaf associated with a file path
    private findLeafForPath(filePath: string): WorkspaceLeaf | null {
        // Iterate through all open leaves and check if their view is a MarkdownView and file path matches
        for (const leaf of this.app.workspace.getLeavesOfType('markdown')) {
            // Check if the leaf's view is a MarkdownView and has a file property
            if (leaf.view instanceof MarkdownView && leaf.view.file && leaf.view.file.path === filePath) {
                return leaf;
            }
        }
        return null;
    }
}
