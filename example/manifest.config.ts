import { defineManifest } from "@crxjs/vite-plugin";

export default defineManifest({
	manifest_version: 3,
	name: "mv3-keepalive example",
	version: "0.0.1",
	description: "Demo showing withKeepAlive() during long async work and scheduleAlarm() for durable recurring jobs.",
	action: {
		default_popup: "src/popup/index.html",
		default_title: "mv3-keepalive demo",
	},
	background: {
		service_worker: "src/background.ts",
		type: "module",
	},
	permissions: ["alarms", "storage"],
});
