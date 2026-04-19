import {App, PluginSettingTab, Setting} from "obsidian";
import CounterPlugin from "./main";

export interface CounterPluginSettings {
	counters: Record<string, number>;
	customNames: Record<string, string>;
	mySetting: string;
}

export const DEFAULT_SETTINGS: CounterPluginSettings = {
	counters: {},
	customNames: {},
	mySetting: 'default'
}

export class CounterSettingTab extends PluginSettingTab {
	plugin: CounterPlugin;

	constructor(app: App, plugin: CounterPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl} = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName('Settings #1')
			.setDesc('It\'s a secret')
			.addText(text => text
				.setPlaceholder('Enter your secret')
				.setValue(this.plugin.settings.mySetting)
				.onChange(async (value) => {
					this.plugin.settings.mySetting = value;
					await this.plugin.saveSettings();
				}));
	}
}
