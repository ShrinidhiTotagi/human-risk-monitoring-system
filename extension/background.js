// Human Risk Monitor - Background Service Worker
// Handles event transport, retry logic, and heartbeat

const CONFIG = {
  API_BASE_URL: 'https://your-app.railway.app/api',
  LOCAL_DEV_URL: 'http://localhost:8001/api',
  USE_LOCAL: true,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 2000,
  HEARTBEAT_INTERVAL: 60000,
  MAX_QUEUE_SIZE: 100
};

const eventQueue = [];
let userId = 1;
let isOnline = true;

function getApiUrl() {
  return CONFIG.USE_LOCAL ? CONFIG.LOCAL_DEV_URL : CONFIG.API_BASE_URL;
}

// Initialize extension
chrome.runtime.onInstalled.addListener(async () => {
  console.log('[HRM Background] Extension installed/updated');
  const result = await chrome.storage.local.get(['userId', 'consentGiven']);
  userId = result.userId || 1;
  if (!result.consentGiven) {
    console.log('[HRM Background] Consent not given, monitoring paused');
  }
  startHeartbeat();
  processEventQueue();
});

// Also init on service worker startup (not just install)
chrome.storage.local.get(['userId', 'consentGiven'], (result) => {
  userId = result.userId || 1;
});

// Listen for events from content script and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'LOG_EVENT') {
    handleEvent(message.payload, sender.tab);
    sendResponse({ success: true });
  }
  if (message.type === 'CONSENT_CHANGED') {
    syncConsentToBackend(message.consentGiven);
    sendResponse({ success: true });
  }
  if (message.type === 'GET_STATUS') {
    sendResponse({
      isOnline: isOnline,
      queueSize: eventQueue.length,
      userId: userId
    });
  }
  return true;
});

// Sync consent to backend
async function syncConsentToBackend(consentGiven) {
  try {
    await fetch(`${getApiUrl()}/events/consent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        consent_given: consentGiven,
        timestamp: Date.now()
      })
    });
    console.log('[HRM Background] Consent synced to backend:', consentGiven);
  } catch (e) {
    console.error('[HRM Background] Consent sync failed:', e.message);
  }
}

// Handle incoming event
async function handleEvent(payload, tab) {
  const { consentGiven } = await chrome.storage.local.get(['consentGiven']);
  if (!consentGiven) {
    console.log('[HRM Background] Event blocked - no consent');
    return;
  }

  const enrichedPayload = {
    ...payload,
    user_id: userId,
    tab_id: tab?.id,
    tab_url: tab?.url,
    tab_title: tab?.title,
    window_id: tab?.windowId,
    incognito: tab?.incognito || false,
    timestamp: payload.timestamp || Date.now()
  };

  const success = await sendEventToBackend(enrichedPayload);
  if (!success) {
    queueEvent(enrichedPayload);
  }
}

// Send event to backend
async function sendEventToBackend(payload, attempt = 1) {
  try {
    const response = await fetch(`${getApiUrl()}/events/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`[HRM Background] Event sent: ${payload.event_type} | status: ${data.status}`);
      isOnline = true;
      return true;
    } else {
      console.error(`[HRM Background] Server error: ${response.status}`);
      isOnline = false;
      return false;
    }
  } catch (error) {
    console.error(`[HRM Background] Network error (attempt ${attempt}):`, error.message);
    isOnline = false;
    if (attempt < CONFIG.RETRY_ATTEMPTS) {
      await sleep(CONFIG.RETRY_DELAY * attempt);
      return sendEventToBackend(payload, attempt + 1);
    }
    return false;
  }
}

function queueEvent(payload) {
  if (eventQueue.length >= CONFIG.MAX_QUEUE_SIZE) {
    eventQueue.shift();
  }
  eventQueue.push(payload);
  chrome.storage.local.set({ eventQueue: eventQueue });
}

async function processEventQueue() {
  if (eventQueue.length === 0) return;
  const eventsToProcess = [...eventQueue];
  eventQueue.length = 0;
  for (const event of eventsToProcess) {
    const success = await sendEventToBackend(event);
    if (!success) queueEvent(event);
    await sleep(100);
  }
  chrome.storage.local.set({ eventQueue: eventQueue });
}

function startHeartbeat() {
  setInterval(async () => {
    const { consentGiven } = await chrome.storage.local.get(['consentGiven']);
    if (!consentGiven) return;
    try {
      await fetch(`${getApiUrl()}/events/heartbeat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          extension_version: chrome.runtime.getManifest().version,
          timestamp: Date.now(),
          queue_size: eventQueue.length
        })
      });
      isOnline = true;
      if (eventQueue.length > 0) processEventQueue();
    } catch (error) {
      console.error('[HRM Background] Heartbeat failed:', error.message);
      isOnline = false;
    }
  }, CONFIG.HEARTBEAT_INTERVAL);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Load queued events from storage on startup
chrome.storage.local.get(['eventQueue', 'userId'], (result) => {
  if (result.eventQueue) {
    eventQueue.push(...result.eventQueue);
  }
  if (result.userId) userId = result.userId;
});

console.log('[HRM Background] Service worker initialized');
