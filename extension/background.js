chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === "BRIDGE_API") {
    fetch(`http://127.0.0.1:8765${msg.endpoint}`, {
      method: msg.method || "POST",
      headers: { "Content-Type": "application/json" },
      body: msg.body ? JSON.stringify(msg.body) : undefined
    })
      .then((res) => res.json())
      .then((data) => sendResponse({ ok: true, data }))
      .catch(() => sendResponse({ ok: false, data: null }));
    return true;
  }
});