Watch With Me - Chrome extension
--------------------------------
What it does:
- Tracks time spent on websites when the Chrome window is focused and the tab is active.
- Stores usage per day (YYYY-MM-DD) in chrome.storage.local.
- Shows today's totals in the popup.
- Options to export CSV, reset day, and set alert thresholds.

How to install (developer mode):
1. Open chrome://extensions
2. Enable Developer mode (top-right).
3. Click "Load unpacked" and select the folder 'Watch_With_Me'.
4. The extension icon will appear in the toolbar.

Files:
- manifest.json        : extension manifest
- background.js        : service worker that handles tracking
- popup.html/js        : UI to show today's stats and export/reset
- options.html         : settings (daily reset, alerts, export/import)
- style.css            : shared styles
- icons/               : included placeholder icons

Notes:
- The tracker uses alarms every 10 seconds to commit time. Chrome's service worker lifecycle may unload; alarms ensure periodic ticks.
- If you want more precision, reduce TICK_SECONDS in background.js, but beware of battery/performance.
