const COUNTER_KEY = "tickCount";

const $long = document.getElementById("long") as HTMLButtonElement;
const $longOut = document.getElementById("long-out") as HTMLOutputElement;
const $start = document.getElementById("start") as HTMLButtonElement;
const $stop = document.getElementById("stop") as HTMLButtonElement;
const $count = document.getElementById("count") as HTMLOutputElement;

async function refreshCounter() {
	const { [COUNTER_KEY]: count = 0 } = await chrome.storage.local.get(COUNTER_KEY);
	$count.textContent = String(count);
}

$long.addEventListener("click", async () => {
	$long.disabled = true;
	$longOut.textContent = "Running… (35s)";
	const reply = await chrome.runtime.sendMessage({ type: "RUN_LONG_TASK" });
	$longOut.textContent = reply?.message ?? "Done.";
	$long.disabled = false;
});

$start.addEventListener("click", async () => {
	await chrome.runtime.sendMessage({ type: "START_ALARM" });
});

$stop.addEventListener("click", async () => {
	await chrome.runtime.sendMessage({ type: "STOP_ALARM" });
});

chrome.storage.onChanged.addListener((changes) => {
	if (COUNTER_KEY in changes) refreshCounter();
});

void refreshCounter();
