function formatMinutes(seconds) {
  const mins = Math.floor(seconds / 60);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs > 0) return `${hrs}h ${remMins}m`;
  return `${mins}m`;
}

function getDomainFromUrl(url) {
  try {
    const u = new URL(url);
    return u.hostname;
  } catch (e) {
    return null;
  }
}

let currentActiveDomain = null;

async function getCurrentActiveDomain() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    return tab ? getDomainFromUrl(tab.url || "") : null;
  } catch (e) {
    return null;
  }
}

async function updateUI(domains) {
  const domainList = document.getElementById("domainList");
  const totalTimeEl = document.getElementById("totalTime");
  const topSiteTimeEl = document.getElementById("topSiteTime");
  const siteCountEl = document.getElementById("siteCount");

  // Get current active domain
  currentActiveDomain = await getCurrentActiveDomain();

  const entries = Object.entries(domains).sort((a, b) => b[1] - a[1]);

  // Calculate total seconds
  let totalSeconds = 0;
  entries.forEach(([_, seconds]) => {
    totalSeconds += seconds;
  });

  // Clear the list
  domainList.innerHTML = "";

  // Show empty state if no domains
  if (entries.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    emptyState.innerHTML = `
      <div class="empty-state-icon">📊</div>
      <div class="empty-state-text">No browsing data yet</div>
      <div class="empty-state-subtext">Start browsing to track your time</div>
    `;
    domainList.appendChild(emptyState);
    totalTimeEl.textContent = "0m";
    topSiteTimeEl.textContent = "0m";
    siteCountEl.textContent = "0";
    return;
  }

  // Create rows with progress bars
  for (let i = 0; i < Math.min(8, entries.length); i++) {
    const [domain, seconds] = entries[i];
    const percentage = totalSeconds > 0 ? Math.round((seconds / totalSeconds) * 100) : 0;
    const isActive = domain === currentActiveDomain;

    const row = document.createElement("div");
    row.className = `row ${isActive ? 'active' : ''}`;
    row.title = `${domain} - ${formatMinutes(seconds)} (${percentage}%)`;

    // Row content wrapper
    const rowContent = document.createElement("div");
    rowContent.className = "row-content";

    // Domain wrapper with active indicator
    const domainWrapper = document.createElement("div");
    domainWrapper.className = "domain-wrapper";

    if (isActive) {
      const activeIndicator = document.createElement("div");
      activeIndicator.className = "active-indicator";
      activeIndicator.title = "Currently active";
      domainWrapper.appendChild(activeIndicator);
    }

    const domainSpan = document.createElement("span");
    domainSpan.className = "domain";
    domainSpan.textContent = domain;
    domainWrapper.appendChild(domainSpan);

    // Time with percentage
    const timeWrapper = document.createElement("div");
    timeWrapper.style.display = "flex";
    timeWrapper.style.alignItems = "center";

    const timeSpan = document.createElement("span");
    timeSpan.className = "time";
    timeSpan.textContent = formatMinutes(seconds);

    const percentageSpan = document.createElement("span");
    percentageSpan.className = "percentage";
    percentageSpan.textContent = `${percentage}%`;

    timeWrapper.appendChild(timeSpan);
    timeWrapper.appendChild(percentageSpan);

    rowContent.appendChild(domainWrapper);
    rowContent.appendChild(timeWrapper);

    // Progress bar
    const progressContainer = document.createElement("div");
    progressContainer.className = "progress-bar-container";

    const progressBar = document.createElement("div");
    progressBar.className = "progress-bar";
    progressBar.style.width = `${percentage}%`;

    progressContainer.appendChild(progressBar);

    row.appendChild(rowContent);
    row.appendChild(progressContainer);
    domainList.appendChild(row);
  }

  totalTimeEl.textContent = formatMinutes(totalSeconds);
  topSiteTimeEl.textContent = entries[0] ? formatMinutes(entries[0][1]) : "0m";
  siteCountEl.textContent = entries.length;
}

async function refreshData() {
  try {
    chrome.runtime.sendMessage({ type: "GET_USAGE_TODAY" }, (response) => {
      if (chrome.runtime.lastError) {
        console.error("Error:", chrome.runtime.lastError);
        return;
      }
      updateUI(response?.domains || {});
    });
  } catch (error) {
    console.error("Error refreshing data:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const dateLabel = document.getElementById("dateLabel");
  const resetBtn = document.getElementById("resetBtn");

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric"
  });
  dateLabel.textContent = today;

  // Initial load
  refreshData();

  // Auto-refresh every 5 seconds for real-time updates
  setInterval(() => {
    refreshData();
  }, 5000);

  // Also refresh when popup regains focus
  window.addEventListener("focus", () => {
    refreshData();
  });

  resetBtn.addEventListener("click", () => {
    const todayKey = new Date().toISOString().slice(0, 10);
    chrome.storage.local.get("usageData", (result) => {
      const data = result.usageData || {};
      delete data[todayKey];
      chrome.storage.local.set({ usageData: data }, () => {
        updateUI({});
        resetBtn.textContent = "Reset Done ✓";
        setTimeout(() => (resetBtn.textContent = "Reset Today"), 1500);
      });
    });
  });
});
