let currentDomain = null;
let lastTimestamp = Date.now();
let isWindowFocused = true;
let isUserIdle = false;

function getDomainFromUrl(url) {
  try {
    const u = new URL(url);
    return u.hostname;
  } catch (e) {
    return null;
  }
}

// Get current active tab info
async function getActiveTabInfo() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  return tab ? getDomainFromUrl(tab.url || "") : null;
}

// Update timer state
async function updateTimerState() {
  const now = Date.now();
  const domain = await getActiveTabInfo();
  
  // Commit previous time if conditions met
  if (currentDomain && isWindowFocused && !isUserIdle && currentDomain === domain) {
    await addTimeForDomain(currentDomain, now - lastTimestamp);
  }
  
  lastTimestamp = now;
  currentDomain = domain;
}

// Alarm handler - runs every 30 seconds
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'trackTime') {
    if (isWindowFocused && !isUserIdle && currentDomain) {
      await updateTimerState();
    }
  }
});

// Tab events
chrome.tabs.onActivated.addListener(async () => {
  await updateTimerState();
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (tab.active && changeInfo.url && changeInfo.status === 'complete') {
    await updateTimerState();
  }
});

// Window focus
chrome.windows.onFocusChanged.addListener(async (windowId) => {
  const now = Date.now();
  
  if (windowId !== chrome.windows.WINDOW_ID_NONE) {
    // Chrome gained focus
    if (!isWindowFocused) {
      isWindowFocused = true;
      await updateTimerState();
    }
  } else {
    // Chrome lost focus
    if (currentDomain && !isUserIdle) {
      await addTimeForDomain(currentDomain, now - lastTimestamp);
    }
    isWindowFocused = false;
    lastTimestamp = now;
  }
});

// Idle detection
chrome.idle.setDetectionInterval(60);
chrome.idle.onStateChanged.addListener(async (newState) => {
  const now = Date.now();
  
  if (newState === 'active' && isUserIdle) {
    isUserIdle = false;
    lastTimestamp = now;
    await updateTimerState();
  } else if (newState !== 'active' && !isUserIdle) {
    if (currentDomain && isWindowFocused) {
      await addTimeForDomain(currentDomain, now - lastTimestamp);
    }
    isUserIdle = true;
    lastTimestamp = now;
  }
});

// Initialize on startup
chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create('trackTime', { periodInMinutes: 0.5 }); // Every 30 sec
});

// Initialize alarm
chrome.alarms.create('trackTime', { periodInMinutes: 0.5 });
await updateTimerState();


const DAILY_LIMIT_SEC = 3 * 60 * 60; // 3 hours

async function checkDailyLimit(today) {
  const { usageData = {}, lastLimitAlertDate } = await chrome.storage.local.get([
    "usageData",
    "lastLimitAlertDate"
  ]);
  const dayData = usageData[today] || {};
  const total = Object.values(dayData).reduce((a, b) => a + b, 0);

  if (total >= DAILY_LIMIT_SEC && lastLimitAlertDate !== today) {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon128.png",
      title: "Screen time limit reached",
      message: "You have exceeded your daily screen-time goal in Chrome."
    });
    await chrome.storage.local.set({ lastLimitAlertDate: today });
  }
}

async function addTimeForDomain(domain, deltaMs) {
  if (!domain || deltaMs <= 0) return;
  const deltaSec = Math.floor(deltaMs / 1000);

  const today = new Date().toISOString().slice(0, 10);
  const key = "usageData";

  const result = await chrome.storage.local.get(key);
  const data = result[key] || {};

  if (!data[today]) data[today] = {};
  if (!data[today][domain]) data[today][domain] = 0;

  data[today][domain] += deltaSec;
  await chrome.storage.local.set({ [key]: data });

  await checkDailyLimit(today);
}
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GET_USAGE_TODAY") {
    chrome.storage.local.get("usageData").then((result) => {
      const today = new Date().toISOString().slice(0, 10);
      const data = result.usageData || {};
      sendResponse({ day: today, domains: data[today] || {} });
    });
    return true;
  }

  if (message.type === "GET_LIVE_STATE") {
    sendResponse({
      currentDomain,
      lastTimestamp,
      isWindowFocused,
      isUserIdle
    });
    return true;
  }
});
