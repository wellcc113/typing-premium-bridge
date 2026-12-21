# Typing.com but Premium

下載 Typing.com Premium，不但全站零延遲輸入，還能隨時接續及背景協作。

立即解鎖一切 Typing.com Premium 功能，包含人機協作、自動推進與任意鍵跟打三種模式，不受手速與打字錯誤干擾。

## 檔案結構

- `extension/`：Chromium（Edge / Chrome）瀏覽器擴充功能資料夾
- `TypingBridge.exe`：本機系統層級按鍵事件注入與全域快捷鍵服務
- `config.json`：首次啟動 `TypingBridge.exe` 後自動生成的設定檔（本機留存）

## 快捷鍵一覽

| 快捷鍵 | 功能說明 |
| :--- | :--- |
| `F1` | 啟動 / 接續 模式1：人機協作（停手 1.0 秒後自動接續） |
| `F2` | 啟動 / 接續 模式2：機機協作（屏蔽實體鍵盤自動輸入） |
| `F3` | 啟動 / 接續 模式3：人人協作（按任意鍵自動輸入正確字元） |
| `F4` | 切換至慢速預設（預設 20 WPM） |
| `F5` | 減速（預設 -1 WPM） |
| `F6` | 加速（預設 +1 WPM） |
| `F7` | 切換至快速預設（預設 40 WPM） |
| `F8` | 於畫面頂端顯示當前速度與參數 |
| `Esc` | 暫停並立即解除實體鍵盤屏蔽 |

## 安裝與使用方式

1. **下載本專案**：點擊本頁右上角綠色的 **Code** 按鈕，選擇 **Download ZIP**，下載後解壓縮至任意資料夾（或使用 `git clone` 下載）。
2. **載入瀏覽器擴充功能**（僅需設定一次）：
   - 開啟 Edge 或 Chrome，前往 `edge://extensions` 或 `chrome://extensions`。
   - 開啟右上角「開發人員模式」，點擊「載入解壓縮」，選擇本專案中的 **`extension`** 資料夾。
   - 點擊瀏覽器工具列的擴充功能圖示即可開啟參數設定面板。
3. **啟動本機服務**：雙擊執行資料夾內的 `TypingBridge.exe`（使用期間請保持視窗開啟），再進入 Typing.com 頁面使用對應快捷鍵。

## 執行檔安全性與設定提醒

- `TypingBridge.exe` 未購買商業數位憑證，且內部呼叫系統底層鍵盤勾子（`SetWindowsHookExW`）與按鍵注入（`SendInput`），首次執行時可能觸發 Windows SmartScreen 或 Defender 誤報提示，屬於未簽章執行檔的常見現象。
- 若需手動編輯 `config.json`，請先關閉 `TypingBridge.exe`，修改存檔後再重新啟動才會生效。

## 免責聲明

本專案僅供技術研究、鍵盤事件機制測試與輸入輔助用途，與 Typing.com 官方無任何關聯。請遵守各平台之服務條款與使用規範。