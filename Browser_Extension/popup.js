const fields = ["wpm", "slow_wpm", "fast_wpm", "step_wpm", "special_pause", "coop_delay", "jitter_pct"];
const msgEl = document.getElementById("msg");

function sendBridge(endpoint, method = "POST", body = null) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "BRIDGE_API", endpoint, method, body }, (res) => {
      resolve(res && res.ok ? res.data : null);
    });
  });
}

async function init() {
  const status = await sendBridge("/status", "GET");
  if (status) {
    document.getElementById("wpm").value = status.wpm;
    document.getElementById("slow_wpm").value = status.slow_wpm;
    document.getElementById("fast_wpm").value = status.fast_wpm;
    document.getElementById("step_wpm").value = status.step_wpm;
    document.getElementById("special_pause").value = status.special_pause;
    document.getElementById("coop_delay").value = status.coop_delay;
    document.getElementById("jitter_pct").value = Math.round((status.jitter_ratio || 0.22) * 100);
    msgEl.textContent = "已連線至本機服務";
  } else {
    chrome.storage.local.get(fields, (saved) => {
      fields.forEach((k) => {
        if (saved[k] !== undefined) document.getElementById(k).value = saved[k];
      });
    });
    msgEl.textContent = "尚未偵測到 TypingBridge.exe";
  }
}

document.getElementById("saveBtn").addEventListener("click", async () => {
  const payload = {
    wpm: Number(document.getElementById("wpm").value),
    slow_wpm: Number(document.getElementById("slow_wpm").value),
    fast_wpm: Number(document.getElementById("fast_wpm").value),
    step_wpm: Number(document.getElementById("step_wpm").value),
    special_pause: Number(document.getElementById("special_pause").value),
    coop_delay: Number(document.getElementById("coop_delay").value),
    jitter_ratio: Number(document.getElementById("jitter_pct").value) / 100
  };
  chrome.storage.local.set({
    ...payload,
    jitter_pct: Number(document.getElementById("jitter_pct").value)
  });
  const ok = await sendBridge("/config", "POST", payload);
  msgEl.textContent = ok ? "設定已儲存並同步至本機程式" : "已儲存至瀏覽器（請開啟 TypingBridge.exe）";
});

document.getElementById("m1Btn").addEventListener("click", () => sendBridge("/config", "POST", { mode: "coop" }));
document.getElementById("m2Btn").addEventListener("click", () => sendBridge("/config", "POST", { mode: "shield" }));
document.getElementById("m3Btn").addEventListener("click", () => sendBridge("/config", "POST", { mode: "anykey" }));
document.getElementById("stopBtn").addEventListener("click", () => sendBridge("/stop", "POST"));

init();