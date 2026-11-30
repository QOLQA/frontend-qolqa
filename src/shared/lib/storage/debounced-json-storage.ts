import type {
	PersistStorage,
	StateStorage,
	StorageValue,
} from "zustand/middleware";

/**
 * zustand `PersistStorage` that coalesces bursts of writes into a single
 * serialization.
 *
 * The default `createJSONStorage` runs `JSON.stringify` and `storage.setItem`
 * synchronously on every store `set`. A store that persists a large graph (the
 * modeling canvas persists nodes, edges and every saved version) therefore pays
 * a full serialize + write on every drag frame. This storage keeps the latest
 * `StorageValue` in memory, re-schedules one flush per burst and serializes
 * only when that flush runs.
 *
 * Nothing is lost across page transitions: the pending value is flushed
 * immediately on `pagehide`, on `visibilitychange` when the document becomes
 * hidden, and on `beforeunload`.
 *
 * A write can fail (quota exceeded, storage blocked). A failed value stays
 * pending instead of being dropped, so the next flush trigger or the backoff
 * retry writes it once the browser accepts writes again. `onWriteError` runs
 * once per failure streak and `onWriteRecovered` once when a write of that name
 * succeeds again, which is how the canvas can tell the user that the edits are
 * not being persisted.
 *
 * Reads stay consistent with writes: `getItem` returns the pending value when
 * one exists, so a rehydration that happens inside a window sees the latest
 * state instead of the last flushed snapshot.
 */

const DEFAULT_DELAY_MS = 300;
const DEFAULT_RETRY_DELAYS_MS: readonly number[] = [1000, 2000, 4000];

export type DebouncedJSONStorageOptions = {
	/** Quiet period before a pending write is flushed. */
	delayMs?: number;
	/**
	 * Backoff schedule for retrying a failed write, in milliseconds. The last
	 * entry repeats, so retries never stop while the value is still pending. An
	 * empty array disables the automatic retry (later flush triggers still
	 * retry the pending value).
	 */
	retryDelaysMs?: readonly number[];
	/** Called once when a name starts failing to write. */
	onWriteError?: (error: unknown, name: string) => void;
	/** Called once when a name that was failing finally writes successfully. */
	onWriteRecovered?: (name: string) => void;
};

export type DebouncedJSONStorage<S> = PersistStorage<S> & {
	/** Serializes and writes pending values right now. */
	flush: () => void;
	/** Drops pending values without writing them. */
	cancel: () => void;
	/** Removes the page lifecycle listeners and stops pending retries. */
	dispose: () => void;
};

type WriteResult = { ok: true } | { ok: false; error: unknown };

export function createDebouncedJSONStorage<S>(
	getStorage: () => StateStorage,
	options?: DebouncedJSONStorageOptions
): DebouncedJSONStorage<S> {
	const delayMs = options?.delayMs ?? DEFAULT_DELAY_MS;
	const retryDelaysMs = options?.retryDelaysMs ?? DEFAULT_RETRY_DELAYS_MS;
	const onWriteError = options?.onWriteError;
	const onWriteRecovered = options?.onWriteRecovered;

	const pending = new Map<string, StorageValue<S>>();
	/** Consecutive failed writes per name; empty until a write fails. */
	const failures = new Map<string, number>();
	let timer: ReturnType<typeof setTimeout> | null = null;
	let retryTimer: ReturnType<typeof setTimeout> | null = null;
	let listeningForPageLifecycle = false;

	// `getStorage` throws when the storage does not exist (server render, or a
	// browser that blocks it), exactly like the `try/catch` inside
	// `createJSONStorage`. Resolving it lazily keeps the module importable in
	// any environment.
	const resolveStorage = (): StateStorage | null => {
		try {
			return getStorage();
		} catch {
			return null;
		}
	};

	const write = (name: string, value: StorageValue<S>): WriteResult => {
		const storage = resolveStorage();
		// Nothing to persist here (server render): neither a success nor a
		// failure the user could act on.
		if (!storage) return { ok: true };

		try {
			storage.setItem(name, JSON.stringify(value));
			return { ok: true };
		} catch (error) {
			return { ok: false, error };
		}
	};

	const clearTimer = (): void => {
		if (timer !== null) {
			clearTimeout(timer);
			timer = null;
		}
	};

	const clearRetryTimer = (): void => {
		if (retryTimer !== null) {
			clearTimeout(retryTimer);
			retryTimer = null;
		}
	};

	const retryDelayFor = (failureCount: number): number | null => {
		if (retryDelaysMs.length === 0) return null;

		const index = Math.min(failureCount - 1, retryDelaysMs.length - 1);
		return retryDelaysMs[index];
	};

	const scheduleRetry = (retryDelay: number): void => {
		clearRetryTimer();
		retryTimer = setTimeout(() => {
			retryTimer = null;
			flush();
		}, retryDelay);
	};

	function flush(): void {
		clearTimer();
		clearRetryTimer();
		if (pending.size === 0) return;

		let nextRetryDelay: number | null = null;
		Array.from(pending.entries()).forEach(([name, value]) => {
			const result = write(name, value);

			if (result.ok) {
				// Only a successful write releases the pending value.
				if (pending.get(name) === value) pending.delete(name);
				if (failures.delete(name)) onWriteRecovered?.(name);
				return;
			}

			const isStreakStart = !failures.has(name);
			const failureCount = (failures.get(name) ?? 0) + 1;
			failures.set(name, failureCount);
			// One report per streak: a retry loop must not flood the UI.
			if (isStreakStart) onWriteError?.(result.error, name);

			const retryDelay = retryDelayFor(failureCount);
			if (retryDelay !== null) {
				nextRetryDelay = Math.max(nextRetryDelay ?? 0, retryDelay);
			}
		});

		if (nextRetryDelay !== null) scheduleRetry(nextRetryDelay);
	}

	const cancel = (): void => {
		clearTimer();
		clearRetryTimer();
		pending.clear();
		failures.clear();
	};

	const scheduleFlush = (): void => {
		clearTimer();
		timer = setTimeout(() => {
			timer = null;
			flush();
		}, delayMs);
	};

	const flushWhenHidden = (): void => {
		if (typeof document !== "undefined" && document.visibilityState === "hidden") {
			flush();
		}
	};

	// Registered on the first write and only once per storage, so importing
	// this module during a server render never touches `window`.
	const listenForPageLifecycle = (): void => {
		if (listeningForPageLifecycle || typeof window === "undefined") return;

		listeningForPageLifecycle = true;
		window.addEventListener("pagehide", flush);
		window.addEventListener("beforeunload", flush);
		window.addEventListener("visibilitychange", flushWhenHidden);
	};

	const dispose = (): void => {
		clearTimer();
		clearRetryTimer();
		if (!listeningForPageLifecycle || typeof window === "undefined") return;

		listeningForPageLifecycle = false;
		window.removeEventListener("pagehide", flush);
		window.removeEventListener("beforeunload", flush);
		window.removeEventListener("visibilitychange", flushWhenHidden);
	};

	return {
		getItem: (name) => {
			const pendingValue = pending.get(name);
			if (pendingValue !== undefined) return pendingValue;

			const storage = resolveStorage();
			if (!storage) return null;

			let raw: string | null;
			try {
				const stored = storage.getItem(name);
				// This storage is deliberately synchronous: zustand hydrates with it
				// during store creation.
				raw = typeof stored === "string" ? stored : null;
			} catch {
				return null;
			}
			if (raw === null) return null;

			try {
				return JSON.parse(raw) as StorageValue<S>;
			} catch {
				// Corrupted entry (manual edit, truncated write, other app
				// version): treat it as missing so the store hydrates its
				// defaults instead of failing.
				return null;
			}
		},
		setItem: (name, value) => {
			listenForPageLifecycle();
			pending.set(name, value);
			scheduleFlush();
		},
		removeItem: (name) => {
			pending.delete(name);
			failures.delete(name);
			if (pending.size === 0) {
				clearTimer();
				clearRetryTimer();
			}

			const storage = resolveStorage();
			if (!storage) return;

			try {
				storage.removeItem(name);
			} catch {
				// Same as `write`: persistence failures stay local.
			}
		},
		flush,
		cancel,
		dispose,
	};
}
