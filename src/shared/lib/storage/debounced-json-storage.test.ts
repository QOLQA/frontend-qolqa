import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StateStorage } from "zustand/middleware";
import { createDebouncedJSONStorage } from "./debounced-json-storage";

/**
 * Contract of the debounced zustand `PersistStorage` helper used by the canvas
 * store: writes are coalesced into a single serialize + localStorage write per
 * burst, reads stay consistent with the pending value, and the page lifecycle
 * events flush immediately so unsaved canvas edits are never lost.
 */

const DELAY_MS = 300;

function createMemoryStorage() {
	const values = new Map<string, string>();
	const setItem = vi.fn((name: string, value: string) => {
		values.set(name, value);
	});
	const getItem = vi.fn((name: string): string | null => values.get(name) ?? null);
	const removeItem = vi.fn((name: string) => {
		values.delete(name);
	});
	const storage: StateStorage = { getItem, setItem, removeItem };

	return { storage, values, setItem, getItem, removeItem };
}

type Payload = { count: number };

describe("createDebouncedJSONStorage", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		localStorage.clear();
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("coalesces writes in the same window into one serialize and one underlying write with the last value", () => {
		const { storage, setItem } = createMemoryStorage();
		const stringify = vi.spyOn(JSON, "stringify");
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 1 } });
		debounced.setItem("canvas", { state: { count: 2 } });
		debounced.setItem("canvas", { state: { count: 3 } });

		expect(setItem).not.toHaveBeenCalled();
		expect(stringify).not.toHaveBeenCalled();

		vi.advanceTimersByTime(DELAY_MS - 1);
		expect(setItem).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);
		expect(setItem).toHaveBeenCalledTimes(1);
		expect(setItem).toHaveBeenCalledWith("canvas", '{"state":{"count":3}}');
		expect(stringify).toHaveBeenCalledTimes(1);
	});

	it("restarts the window on every write so a long burst still writes once, at the end", () => {
		const { storage, setItem } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS - 100);
		debounced.setItem("canvas", { state: { count: 2 } });

		vi.advanceTimersByTime(100);
		expect(setItem).not.toHaveBeenCalled();

		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).toHaveBeenCalledTimes(1);
		expect(setItem).toHaveBeenCalledWith("canvas", '{"state":{"count":2}}');
	});

	it("returns the pending value from getItem before the flush and the stored value after it", () => {
		const { storage, values } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 7 } });

		expect(values.has("canvas")).toBe(false);
		expect(debounced.getItem("canvas")).toEqual({ state: { count: 7 } });

		vi.advanceTimersByTime(DELAY_MS);

		expect(debounced.getItem("canvas")).toEqual({ state: { count: 7 } });
		expect(values.get("canvas")).toBe('{"state":{"count":7}}');
	});

	it("flushes immediately on pagehide and on beforeunload", () => {
		const { storage, setItem } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 1 } });
		window.dispatchEvent(new Event("pagehide"));

		expect(setItem).toHaveBeenCalledTimes(1);
		expect(setItem).toHaveBeenLastCalledWith(
			"canvas",
			'{"state":{"count":1}}'
		);

		debounced.setItem("canvas", { state: { count: 2 } });
		window.dispatchEvent(new Event("beforeunload"));

		expect(setItem).toHaveBeenCalledTimes(2);
		expect(setItem).toHaveBeenLastCalledWith(
			"canvas",
			'{"state":{"count":2}}'
		);

		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).toHaveBeenCalledTimes(2);
	});

	it("flushes on visibilitychange only when the document becomes hidden", () => {
		const { storage, setItem } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});
		const visibility = vi
			.spyOn(document, "visibilityState", "get")
			.mockReturnValue("visible");

		debounced.setItem("canvas", { state: { count: 1 } });
		window.dispatchEvent(new Event("visibilitychange"));
		expect(setItem).not.toHaveBeenCalled();

		visibility.mockReturnValue("hidden");
		window.dispatchEvent(new Event("visibilitychange"));

		expect(setItem).toHaveBeenCalledTimes(1);
		expect(setItem).toHaveBeenCalledWith("canvas", '{"state":{"count":1}}');
	});

	it("cancels a pending write when the item is removed", () => {
		const { storage, values, setItem, removeItem } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});
		values.set("canvas", '{"state":{"count":0}}');

		debounced.setItem("canvas", { state: { count: 1 } });
		debounced.removeItem("canvas");

		expect(removeItem).toHaveBeenCalledWith("canvas");
		expect(values.has("canvas")).toBe(false);

		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).not.toHaveBeenCalled();
		expect(debounced.getItem("canvas")).toBeNull();
	});

	it("returns null when nothing was persisted yet", () => {
		const { storage } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		expect(debounced.getItem("canvas")).toBeNull();
	});

	it("returns null instead of throwing when the stored value is not valid JSON", () => {
		const { storage, values } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});
		values.set("canvas", "{not json");

		expect(debounced.getItem("canvas")).toBeNull();
	});

	it("exposes flush() so a caller can write on demand without waiting", () => {
		const { storage, setItem } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 4 } });
		debounced.flush();

		expect(setItem).toHaveBeenCalledTimes(1);
		expect(setItem).toHaveBeenCalledWith("canvas", '{"state":{"count":4}}');

		debounced.flush();
		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).toHaveBeenCalledTimes(1);
	});

	it("degrades to a no-op when the storage cannot be resolved (server render)", () => {
		const debounced = createDebouncedJSONStorage<Payload>(
			() => {
				throw new ReferenceError("localStorage is not defined");
			},
			{ delayMs: DELAY_MS }
		);

		expect(debounced.getItem("canvas")).toBeNull();

		debounced.setItem("canvas", { state: { count: 1 } });
		expect(() => vi.advanceTimersByTime(DELAY_MS)).not.toThrow();
		expect(() => debounced.removeItem("canvas")).not.toThrow();
	});
});

/**
 * A write can fail in a real browser (quota exceeded, storage blocked). Losing
 * that snapshot silently means the user keeps editing a canvas that will be
 * gone after a reload, so a failed write must keep its pending value, retry on
 * its own, and report the failure once per streak.
 */
const RETRY_DELAYS_MS = [1000, 2000, 4000];

function createFailingStorage() {
	const values = new Map<string, string>();
	const failure = {
		active: false,
		error: new DOMException("Quota exceeded", "QuotaExceededError") as unknown,
	};
	const setItem = vi.fn((name: string, value: string) => {
		if (failure.active) throw failure.error;
		values.set(name, value);
	});
	const storage: StateStorage = {
		getItem: (name) => values.get(name) ?? null,
		setItem,
		removeItem: (name) => {
			values.delete(name);
		},
	};

	return { storage, values, setItem, failure };
}

describe("createDebouncedJSONStorage write failures", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("keeps the pending value after a failed write and reports the failure once", () => {
		const { storage, values, setItem, failure } = createFailingStorage();
		const onWriteError = vi.fn();
		const onWriteRecovered = vi.fn();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
			onWriteError,
			onWriteRecovered,
		});

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);

		expect(setItem).toHaveBeenCalledTimes(1);
		expect(values.has("canvas")).toBe(false);
		// The pending value is kept, so a rehydration still sees the latest state.
		expect(debounced.getItem("canvas")).toEqual({ state: { count: 1 } });
		expect(onWriteError).toHaveBeenCalledTimes(1);
		expect(onWriteError).toHaveBeenCalledWith(failure.error, "canvas");
		expect(onWriteRecovered).not.toHaveBeenCalled();
	});

	it("retries a failed write on its own with a capped backoff until it succeeds", () => {
		const { storage, values, setItem, failure } = createFailingStorage();
		const onWriteError = vi.fn();
		const onWriteRecovered = vi.fn();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
			onWriteError,
			onWriteRecovered,
		});

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).toHaveBeenCalledTimes(1);

		// 1 s, 2 s, 4 s and then 4 s again (capped), with no new edit in between.
		vi.advanceTimersByTime(999);
		expect(setItem).toHaveBeenCalledTimes(1);
		vi.advanceTimersByTime(1);
		expect(setItem).toHaveBeenCalledTimes(2);
		vi.advanceTimersByTime(1999);
		expect(setItem).toHaveBeenCalledTimes(2);
		vi.advanceTimersByTime(1);
		expect(setItem).toHaveBeenCalledTimes(3);
		vi.advanceTimersByTime(3999);
		expect(setItem).toHaveBeenCalledTimes(3);
		vi.advanceTimersByTime(1);
		expect(setItem).toHaveBeenCalledTimes(4);
		vi.advanceTimersByTime(4000);
		expect(setItem).toHaveBeenCalledTimes(5);

		// A whole streak of failures is reported once.
		expect(onWriteError).toHaveBeenCalledTimes(1);

		failure.active = false;
		vi.advanceTimersByTime(4000);

		expect(setItem).toHaveBeenCalledTimes(6);
		expect(values.get("canvas")).toBe('{"state":{"count":1}}');
		expect(onWriteRecovered).toHaveBeenCalledTimes(1);
		expect(onWriteRecovered).toHaveBeenCalledWith("canvas");

		// Nothing is left pending, so the retry loop stops.
		vi.advanceTimersByTime(60_000);
		expect(setItem).toHaveBeenCalledTimes(6);
		expect(onWriteError).toHaveBeenCalledTimes(1);
	});

	it("writes the newest value when an edit arrives during a failure streak", () => {
		const { storage, values, setItem, failure } = createFailingStorage();
		const onWriteError = vi.fn();
		const onWriteRecovered = vi.fn();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
			onWriteError,
			onWriteRecovered,
		});

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);
		expect(onWriteError).toHaveBeenCalledTimes(1);

		debounced.setItem("canvas", { state: { count: 2 } });
		vi.advanceTimersByTime(DELAY_MS);

		expect(setItem).toHaveBeenCalledTimes(2);
		expect(setItem).toHaveBeenLastCalledWith(
			"canvas",
			'{"state":{"count":2}}'
		);
		// Same streak: the failure is not reported again.
		expect(onWriteError).toHaveBeenCalledTimes(1);
		expect(debounced.getItem("canvas")).toEqual({ state: { count: 2 } });

		failure.active = false;
		debounced.flush();

		expect(values.get("canvas")).toBe('{"state":{"count":2}}');
		expect(onWriteRecovered).toHaveBeenCalledTimes(1);
	});

	it("retries a pending failed value on a page lifecycle flush", () => {
		const { storage, values, failure } = createFailingStorage();
		const onWriteError = vi.fn();
		const onWriteRecovered = vi.fn();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
			onWriteError,
			onWriteRecovered,
		});

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);
		expect(values.has("canvas")).toBe(false);

		failure.active = false;
		window.dispatchEvent(new Event("pagehide"));

		expect(values.get("canvas")).toBe('{"state":{"count":1}}');
		expect(onWriteError).toHaveBeenCalledTimes(1);
		expect(onWriteRecovered).toHaveBeenCalledTimes(1);
	});

	it("drops a still failing value on cancel and stops retrying", () => {
		const { storage, setItem, failure } = createFailingStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
		});

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).toHaveBeenCalledTimes(1);

		debounced.cancel();

		expect(debounced.getItem("canvas")).toBeNull();

		failure.active = false;
		vi.advanceTimersByTime(60_000);
		expect(setItem).toHaveBeenCalledTimes(1);
	});

	it("does not report anything when the first write succeeds", () => {
		const { storage, values } = createFailingStorage();
		const onWriteError = vi.fn();
		const onWriteRecovered = vi.fn();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			onWriteError,
			onWriteRecovered,
		});

		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);

		expect(values.get("canvas")).toBe('{"state":{"count":1}}');
		expect(onWriteError).not.toHaveBeenCalled();
		expect(onWriteRecovered).not.toHaveBeenCalled();
	});

	it("stops listening to the page lifecycle after dispose", () => {
		const { storage, setItem } = createFailingStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 1 } });
		debounced.dispose();
		window.dispatchEvent(new Event("pagehide"));

		expect(setItem).not.toHaveBeenCalled();
	});

	it("keeps one debounce timer and one retry timer while a write keeps failing", () => {
		const { storage, setItem, failure } = createFailingStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
		});

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		expect(vi.getTimerCount()).toBe(1);

		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).toHaveBeenCalledTimes(1);
		expect(vi.getTimerCount()).toBe(1);

		// An edit during the streak adds one debounce timer, never a second
		// retry loop, and the flush that follows leaves one retry timer.
		debounced.setItem("canvas", { state: { count: 2 } });
		expect(vi.getTimerCount()).toBe(2);
		vi.advanceTimersByTime(DELAY_MS);
		expect(vi.getTimerCount()).toBe(1);

		// Still one timer after every backoff step.
		vi.advanceTimersByTime(2000);
		expect(vi.getTimerCount()).toBe(1);
		vi.advanceTimersByTime(4000);
		expect(vi.getTimerCount()).toBe(1);

		try {
			failure.active = false;
			vi.advanceTimersByTime(4000);
			expect(vi.getTimerCount()).toBe(0);
		} finally {
			debounced.cancel();
		}
	});

	it("retries a failed write when the document becomes hidden", () => {
		const { storage, values, failure } = createFailingStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
		});
		const visibility = vi
			.spyOn(document, "visibilityState", "get")
			.mockReturnValue("visible");

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);
		expect(values.has("canvas")).toBe(false);

		failure.active = false;
		window.dispatchEvent(new Event("visibilitychange"));
		expect(values.has("canvas")).toBe(false);

		visibility.mockReturnValue("hidden");
		window.dispatchEvent(new Event("visibilitychange"));
		expect(values.get("canvas")).toBe('{"state":{"count":1}}');

		debounced.cancel();
	});

	it("retries a failed write before unload", () => {
		const { storage, values, failure } = createFailingStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
		});

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);
		expect(values.has("canvas")).toBe(false);

		failure.active = false;
		window.dispatchEvent(new Event("beforeunload"));
		expect(values.get("canvas")).toBe('{"state":{"count":1}}');

		debounced.cancel();
	});

	it("reports a second failure streak after a recovery", () => {
		const { storage, failure } = createFailingStorage();
		const onWriteError = vi.fn();
		const onWriteRecovered = vi.fn();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
			onWriteError,
			onWriteRecovered,
		});

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);
		debounced.setItem("canvas", { state: { count: 2 } });
		vi.advanceTimersByTime(DELAY_MS);
		expect(onWriteError).toHaveBeenCalledTimes(1);

		failure.active = false;
		debounced.flush();
		expect(onWriteRecovered).toHaveBeenCalledTimes(1);

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 3 } });
		vi.advanceTimersByTime(DELAY_MS);
		// A new streak is a new report.
		expect(onWriteError).toHaveBeenCalledTimes(2);
		expect(onWriteRecovered).toHaveBeenCalledTimes(1);

		debounced.cancel();
	});

	it("keeps the retry loop bounded while the storage stays blocked", () => {
		const { storage, setItem, failure } = createFailingStorage();
		const onWriteError = vi.fn();
		const onWriteRecovered = vi.fn();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
			onWriteError,
			onWriteRecovered,
		});

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);
		vi.advanceTimersByTime(60_000);

		// The capped 4 s backoff means a minute of a blocked storage costs a
		// handful of attempts, not a tight loop.
		const retries = setItem.mock.calls.length - 1;
		expect(retries).toBeGreaterThanOrEqual(14);
		expect(retries).toBeLessThanOrEqual(18);
		expect(vi.getTimerCount()).toBe(1);
		expect(onWriteError).toHaveBeenCalledTimes(1);
		expect(onWriteRecovered).not.toHaveBeenCalled();

		debounced.cancel();
	});

	it("does not report or retry when the storage cannot be resolved (server render)", () => {
		const onWriteError = vi.fn();
		const onWriteRecovered = vi.fn();
		const debounced = createDebouncedJSONStorage<Payload>(
			() => {
				throw new ReferenceError("localStorage is not defined");
			},
			{
				delayMs: DELAY_MS,
				retryDelaysMs: RETRY_DELAYS_MS,
				onWriteError,
				onWriteRecovered,
			}
		);

		debounced.setItem("canvas", { state: { count: 1 } });
		expect(() => vi.advanceTimersByTime(60_000)).not.toThrow();

		expect(onWriteError).not.toHaveBeenCalled();
		expect(onWriteRecovered).not.toHaveBeenCalled();
		expect(vi.getTimerCount()).toBe(0);
	});

	it("does not loop with an empty retry schedule but still retries on the next flush", () => {
		const { storage, values, failure } = createFailingStorage();
		const onWriteError = vi.fn();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: [],
			onWriteError,
		});

		failure.active = true;
		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS);
		expect(vi.getTimerCount()).toBe(0);
		expect(onWriteError).toHaveBeenCalledTimes(1);

		failure.active = false;
		debounced.flush();
		expect(values.get("canvas")).toBe('{"state":{"count":1}}');

		debounced.cancel();
	});

	it("does not let a failing name block another name", () => {
		const values = new Map<string, string>();
		const failure = { active: true };
		const storage: StateStorage = {
			getItem: (name) => values.get(name) ?? null,
			setItem: (name, value) => {
				if (name === "failing" && failure.active) {
					throw new DOMException("blocked", "SecurityError");
				}
				values.set(name, value);
			},
			removeItem: (name) => {
				values.delete(name);
			},
		};
		const onWriteError = vi.fn();
		const onWriteRecovered = vi.fn();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
			retryDelaysMs: RETRY_DELAYS_MS,
			onWriteError,
			onWriteRecovered,
		});

		debounced.setItem("failing", { state: { count: 1 } });
		debounced.setItem("healthy", { state: { count: 2 } });
		vi.advanceTimersByTime(DELAY_MS);

		expect(values.get("healthy")).toBe('{"state":{"count":2}}');
		expect(values.has("failing")).toBe(false);
		expect(onWriteError).toHaveBeenCalledTimes(1);
		expect(onWriteError).toHaveBeenCalledWith(expect.anything(), "failing");

		failure.active = false;
		vi.advanceTimersByTime(RETRY_DELAYS_MS[0]);

		expect(values.get("failing")).toBe('{"state":{"count":1}}');
		expect(onWriteRecovered).toHaveBeenCalledTimes(1);
		expect(onWriteRecovered).toHaveBeenCalledWith("failing");
		expect(vi.getTimerCount()).toBe(0);
	});
});