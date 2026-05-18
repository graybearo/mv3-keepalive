export interface ScheduleAlarmOptions {
	/** Unique name. Re-using a name replaces the previous alarm. */
	name: string;
	/** How often the handler fires, in minutes. Chrome enforces a 0.5 minimum in release builds. */
	periodMinutes: number;
	/** Delay before the first fire, in minutes. Default: 0 (fires on next tick). */
	delayMinutes?: number;
	/** Async-safe. Errors are caught and ignored — wrap your own try/catch if you need them. */
	handler: () => void | Promise<void>;
}

export interface AlarmHandle {
	name: string;
	cancel: () => Promise<boolean>;
}

const listeners = new Map<string, (alarm: chrome.alarms.Alarm) => void>();
let rootListenerAttached = false;

function ensureRootListener(): void {
	if (rootListenerAttached) return;
	chrome.alarms.onAlarm.addListener((alarm) => {
		const fn = listeners.get(alarm.name);
		if (fn) fn(alarm);
	});
	rootListenerAttached = true;
}

/**
 * Schedule a recurring task backed by `chrome.alarms`. Unlike setInterval,
 * alarms survive service-worker termination — the SW is woken to run the handler.
 */
export function scheduleAlarm(options: ScheduleAlarmOptions): AlarmHandle {
	const { name, periodMinutes, delayMinutes = 0, handler } = options;

	ensureRootListener();

	listeners.set(name, () => {
		Promise.resolve()
			.then(handler)
			.catch(() => {});
	});

	chrome.alarms.create(name, {
		delayInMinutes: delayMinutes,
		periodInMinutes: periodMinutes,
	});

	return {
		name,
		cancel: () => cancelAlarm(name),
	};
}

export async function cancelAlarm(name: string): Promise<boolean> {
	listeners.delete(name);
	return chrome.alarms.clear(name);
}
