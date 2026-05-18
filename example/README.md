# mv3-keepalive — demo extension

A minimal Manifest V3 Chrome extension that exercises both APIs from
[`mv3-keepalive`](../README.md):

- **`withKeepAlive`** — a popup button runs a 35-second background task.
  Without keepalive the SW would die at ~30s and the response would never
  arrive.
- **`scheduleAlarm`** — a 30-second alarm that increments a counter in
  `chrome.storage.local`. The counter keeps ticking even after the SW is
  evicted, because alarms survive termination.

## Run it

```bash
pnpm install
pnpm build
```

Then in Chrome:

1. Open `chrome://extensions/`
2. Toggle **Developer mode** on
3. Click **Load unpacked**
4. Select `example/dist/`
5. Click the extension icon to open the popup

## What to look at

- [src/background.ts](src/background.ts) — service-worker registers a router
  with `withKeepAlive` and `scheduleAlarm`.
- [src/popup/main.ts](src/popup/main.ts) — popup sends messages and reads
  the counter from `chrome.storage`.

## Watch the SW termination

To see why this package matters, open `chrome://serviceworker-internals/`
in another tab while the alarm is running. The SW for this extension will
**stop** and **restart** as Chrome evicts and re-spawns it — but the
counter keeps incrementing.
