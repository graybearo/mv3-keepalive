import { scheduleAlarm, cancelAlarm, withKeepAlive } from "mv3-keepalive";

const ALARM_NAME = "tick";
const COUNTER_KEY = "tickCount";

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
	if (msg?.type === "RUN_LONG_TASK") {
		withKeepAlive(async () => {
			await new Promise((r) => setTimeout(r, 35_000));
			sendResponse({ ok: true, message: "Finished a 35s task without the SW dying." });
		});
		return true;
	}

	if (msg?.type === "START_ALARM") {
		scheduleAlarm({
			name: ALARM_NAME,
			periodMinutes: 0.5,
			handler: async () => {
				const { [COUNTER_KEY]: prev = 0 } = await chrome.storage.local.get(COUNTER_KEY);
				await chrome.storage.local.set({ [COUNTER_KEY]: prev + 1 });
			},
		});
		sendResponse({ ok: true });
		return false;
	}

	if (msg?.type === "STOP_ALARM") {
		void cancelAlarm(ALARM_NAME).then(() => sendResponse({ ok: true }));
		return true;
	}

	return false;
});
