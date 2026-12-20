(function () {
  "use strict";

  let isRunning = false;
  let isStarting = false;
  let emptyCheckCount = 0;
  let lastShowSpeedSeq = null;
  let toastTimer = null;
  let targetWPM = 30;
  let slowWPM = 20;
  let fastWPM = 40;
  let stepWPM = 1;
  let specialPause = 1.0;
  let coopDelay = 1.0;
  let currentMode = "shield";

  const MODE_LABELS = {
    coop: "模式1：人機協作",
    shield: "模式2：機機協作",
    anykey: "模式3：人人協作"
  };

  chrome.storage.local.get(["wpm", "slow_wpm", "fast_wpm", "step_wpm", "special_pause", "coop_delay", "currentMode"], (res) => {
    if (typeof res.wpm === "number") targetWPM = res.wpm;
    if (typeof res.slow_wpm === "number") slowWPM = res.slow_wpm;
    if (typeof res.fast_wpm === "number") fastWPM = res.fast_wpm;
    if (typeof res.step_wpm === "number") stepWPM = res.step_wpm;
    if (typeof res.special_pause === "number") specialPause = res.special_pause;
    if (typeof res.coop_delay === "number") coopDelay = res.coop_delay;
    if (res.currentMode) currentMode = res.currentMode;
  });

  function apiCall(endpoint, method = "POST", body = null) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: "BRIDGE_API", endpoint, method, body },
        (response) => {
          if (chrome.runtime.lastError || !response || !response.ok) {
            resolve(null);
          } else {
            resolve(response.data);
          }
        }
      );
    });
  }

  function showSpeedToast() {
    let toast = document.getElementById("typing-premium-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "typing-premium-toast";
      toast.style.cssText =
        "position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:999999;" +
        "background:rgba(15,23,42,0.9);color:#f8fafc;padding:6px 14px;border-radius:6px;" +
        "font-family:sans-serif;font-size:13px;pointer-events:none;transition:opacity 0.2s;";
      document.body.appendChild(toast);
    }
    toast.textContent = `當前速度：${targetWPM} WPM（${MODE_LABELS[currentMode]} | 標點/大寫停頓 ${specialPause}秒 | 協作延遲 ${coopDelay}秒）`;
    toast.style.opacity = "1";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toast) toast.style.opacity = "0";
    }, 2000);
  }

  function ensurePageFocus() {
    window.focus();
    const container = document.querySelector(
      '.screenBasic, .typing-area, [class*="screenBasic"], main'
    );
    if (container) {
      if (typeof container.click === "function") container.click();
      if (typeof container.focus === "function") container.focus({ preventScroll: true });
    }
  }

  function getRemainingScreenText() {
    const activeEl = document.querySelector(
      '.letter.is-active, .screenBasic-letter.is-active, [class*="letter"][class*="active"]'
    );
    if (!activeEl) return "";

    let selector = ".letter";
    if (activeEl.classList.contains("screenBasic-letter")) {
      selector = ".screenBasic-letter";
    } else if (!activeEl.classList.contains("letter")) {
      const baseClasses = Array.from(activeEl.classList).filter(
        (c) => !c.includes("active") && !c.includes("wrong") && !c.includes("right") && !c.includes("done")
      );
      if (baseClasses.length > 0) selector = "." + baseClasses.join(".");
    }

    const allNodes = Array.from(document.querySelectorAll(selector));
    const startIdx = allNodes.indexOf(activeEl);
    if (startIdx === -1) return "";

    let result = "";
    for (let i = startIdx; i < allNodes.length; i++) {
      const raw = allNodes[i].textContent;
      if (!raw) continue;
      if (raw === "\u00A0" || raw === " ") result += " ";
      else if (raw.includes("↵") || raw.includes("⏎")) result += "\n";
      else result += raw.charAt(0);
    }
    return result;
  }

  async function triggerStart(modeToRun) {
    if (isStarting) return;
    isStarting = true;
    try {
      currentMode = modeToRun;
      chrome.storage.local.set({ currentMode: modeToRun });
      ensurePageFocus();

      const initialText = getRemainingScreenText();
      if (!initialText) {
        await apiCall("/stop", "POST");
        return;
      }

      if (modeToRun === "anykey") {
        const res = await apiCall("/start", "POST", {
          text: initialText,
          wpm: targetWPM,
          mode: "anykey"
        });
        if (!res) return;
        isRunning = true;
        emptyCheckCount = 0;
        return;
      }

      const firstChar = initialText.charAt(0);
      const firstRes = await apiCall("/start", "POST", {
        text: firstChar,
        wpm: targetWPM,
        mode: modeToRun,
        handshake: true
      });
      if (!firstRes) return;

      isRunning = true;
      emptyCheckCount = 0;

      await new Promise((r) => setTimeout(r, 100));
      if (!isRunning) return;

      const afterFirstText = getRemainingScreenText();
      if (afterFirstText.length > 0) {
        const payloadText = afterFirstText === initialText ? initialText : afterFirstText;
        await apiCall("/start", "POST", {
          text: payloadText,
          wpm: targetWPM,
          mode: modeToRun,
          handshake: false
        });
      }
    } finally {
      isStarting = false;
    }
  }

  async function stopBot() {
    isRunning = false;
    await apiCall("/stop", "POST");
  }

  setInterval(async () => {
    if (document.hidden || isStarting) return;

    const status = await apiCall("/status", "GET");
    if (!status) {
      isRunning = false;
      return;
    }

    if (typeof status.wpm === "number") targetWPM = status.wpm;
    if (typeof status.slow_wpm === "number") slowWPM = status.slow_wpm;
    if (typeof status.fast_wpm === "number") fastWPM = status.fast_wpm;
    if (typeof status.step_wpm === "number") stepWPM = status.step_wpm;
    if (typeof status.special_pause === "number") specialPause = status.special_pause;
    if (typeof status.coop_delay === "number") coopDelay = status.coop_delay;

    if (typeof status.show_speed_seq === "number") {
      if (lastShowSpeedSeq === null) {
        lastShowSpeedSeq = status.show_speed_seq;
      } else if (status.show_speed_seq > lastShowSpeedSeq) {
        lastShowSpeedSeq = status.show_speed_seq;
        showSpeedToast();
      }
    }

    if (status.pending_start) {
      isRunning = false;
      await triggerStart(status.pending_mode || currentMode);
      return;
    }

    if (!status.running && isRunning) {
      isRunning = false;
      return;
    }

    if (isRunning && !status.busy && !status.user_typing) {
      const nextText = getRemainingScreenText();
      if (nextText.length > 0) {
        emptyCheckCount = 0;
        await apiCall("/start", "POST", {
          text: nextText,
          wpm: targetWPM,
          mode: currentMode,
          handshake: false
        });
      } else {
        emptyCheckCount++;
        if (emptyCheckCount >= 3) {
          await stopBot();
        }
      }
    }
  }, 75);
})();