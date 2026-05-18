import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startKeepAlive, withKeepAlive } from "./keepalive";

describe("startKeepAlive", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		globalThis.chrome = {
			runtime: {
				getPlatformInfo: vi.fn((cb?: () => void) => cb?.()),
				lastError: undefined,
			},
		} as unknown as typeof chrome;
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("pings on tick and stops when handle.stop() is called", () => {
		const handle = startKeepAlive({ intervalSeconds: 20 });
		const calls = () => (chrome.runtime.getPlatformInfo as ReturnType<typeof vi.fn>).mock.calls.length;

		expect(calls()).toBe(1);
		vi.advanceTimersByTime(20_000);
		expect(calls()).toBe(2);

		handle.stop();
		vi.advanceTimersByTime(60_000);
		expect(calls()).toBe(2);
	});

	it("rejects intervals at or above 30s (Chrome's idle threshold)", () => {
		expect(() => startKeepAlive({ intervalSeconds: 30 })).toThrow();
	});

	it("withKeepAlive stops the loop on success and failure", async () => {
		const promise = withKeepAlive(async () => "ok");
		await vi.runAllTimersAsync();
		await expect(promise).resolves.toBe("ok");

		await expect(
			withKeepAlive(async () => {
				throw new Error("boom");
			}),
		).rejects.toThrow("boom");
	});
});
