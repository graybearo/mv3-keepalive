export interface KeepAliveOptions {
	/** How often to ping, in seconds. Default: 20. Must be < 30 (Chrome's idle threshold). */
	intervalSeconds?: number;
	/** Optional label for debugging. */
	name?: string;
}

export interface KeepAliveHandle {
	stop: () => void;
}

const DEFAULT_INTERVAL_SECONDS = 20;

/**
 * Keep the service worker alive by periodically calling a cheap chrome.* API.
 * Returns a handle whose .stop() ends the keepalive loop.
 *
 * Note: this does not guarantee infinite life — Chrome enforces a hard ceiling
 * (~5 minutes on Chrome 110+ even with active ports). Use it to bridge a known
 * async operation, not as a substitute for persistent storage.
 */
export function startKeepAlive(options: KeepAliveOptions = {}): KeepAliveHandle {
	const interval = (options.intervalSeconds ?? DEFAULT_INTERVAL_SECONDS) * 1000;
	if (interval >= 30_000) {
		throw new Error("mv3-keepalive: intervalSeconds must be < 30 (Chrome's idle threshold).");
	}

	let stopped = false;
	const tick = () => {
		if (stopped) return;
		try {
			chrome.runtime.getPlatformInfo(() => void chrome.runtime.lastError);
		} catch {
			// SW already torn down; nothing we can do
		}
	};

	tick();
	const id = setInterval(tick, interval);

	return {
		stop: () => {
			stopped = true;
			clearInterval(id);
		},
	};
}

/**
 * Run `work()` while keeping the service worker alive. Always stops the loop
 * when `work` settles (success or failure).
 */
export async function withKeepAlive<T>(
	work: () => Promise<T>,
	options?: KeepAliveOptions,
): Promise<T> {
	const handle = startKeepAlive(options);
	try {
		return await work();
	} finally {
		handle.stop();
	}
}
