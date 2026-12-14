import { describe, expect, it } from "vitest";
import type { App, Plugin } from "obsidian";
import { type AnvilApi, getApi, onApi, publishApi } from "../src/registry";

/** Just what the registry uses of a plugin: its app, and cleanups run on unload. */
function fakePlugin(app: App) {
	const cleanups: Array<() => unknown> = [];
	const plugin = { app, register: (cb: () => unknown) => cleanups.push(cb) } as unknown as Plugin;
	return { plugin, unload: () => cleanups.splice(0).forEach((cb) => cb()) };
}

const api = (plugin: string, apiVersion = 1): AnvilApi => ({
	plugin,
	pluginVersion: "1.0.0",
	apiVersion,
});

describe("suite registry", () => {
	it("finds a published API, and loses it when its plugin unloads", () => {
		const app = {} as App;
		const layouts = fakePlugin(app);
		const published = api("anvil-layouts");
		publishApi(layouts.plugin, published);
		expect(getApi(app, "anvil-layouts", 1)).toBe(published);
		layouts.unload();
		expect(getApi(app, "anvil-layouts", 1)).toBeNull();
	});

	it("keeps each app's plugins apart", () => {
		const one = {} as App;
		publishApi(fakePlugin(one).plugin, api("anvil-layouts"));
		expect(getApi({} as App, "anvil-layouts", 1)).toBeNull();
	});

	it("refuses an API of another major version", () => {
		const app = {} as App;
		publishApi(fakePlugin(app).plugin, api("anvil-layouts", 2));
		expect(getApi(app, "anvil-layouts", 1)).toBeNull();
		expect(getApi(app, "anvil-layouts", 2)).not.toBeNull();
	});

	it("tells a waiting plugin when the API arrives and leaves, whatever the load order", () => {
		const app = {} as App;
		const tools = fakePlugin(app);
		const seen: Array<AnvilApi | null> = [];
		onApi(tools.plugin, "anvil-layouts", 1, (found) => seen.push(found));

		const layouts = fakePlugin(app);
		const published = api("anvil-layouts");
		publishApi(layouts.plugin, published);
		publishApi(fakePlugin(app).plugin, api("anvil-other")); // not asked about
		layouts.unload();
		expect(seen).toEqual([null, published, null]);

		tools.unload();
		publishApi(fakePlugin(app).plugin, api("anvil-layouts"));
		expect(seen).toHaveLength(3);
	});

	it("does not let a reloaded plugin's old cleanup remove its new API", () => {
		const app = {} as App;
		const before = fakePlugin(app);
		publishApi(before.plugin, api("anvil-layouts"));
		const fresh = api("anvil-layouts");
		publishApi(fakePlugin(app).plugin, fresh);
		before.unload();
		expect(getApi(app, "anvil-layouts", 1)).toBe(fresh);
	});

	it("keeps telling other listeners when one of them throws", () => {
		const app = {} as App;
		const seen: string[] = [];
		const quiet = console.error;
		console.error = () => {};
		try {
			onApi(fakePlugin(app).plugin, "anvil-layouts", 1, (found) => {
				if (found) throw new Error("faulty listener");
			});
			onApi(fakePlugin(app).plugin, "anvil-layouts", 1, (found) => {
				if (found) seen.push(found.plugin);
			});
			publishApi(fakePlugin(app).plugin, api("anvil-layouts"));
		} finally {
			console.error = quiet;
		}
		expect(seen).toEqual(["anvil-layouts"]);
	});
});
