// Popup UI Logic
const consentScreen = document.getElementById('consentScreen');
const statusScreen = document.getElementById('statusScreen');
const giveConsentBtn = document.getElementById('giveConsent');
const revokeConsentBtn = document.getElementById('revokeConsent');
const reportPhishingBtn = document.getElementById('reportPhishing');
const connectionStatus = document.getElementById('connectionStatus');
const lastSync = document.getElementById('lastSync');
const queueSize = document.getElementById('queueSize');

// Check consent status on load
chrome.storage.local.get(['consentGiven', 'consentTimestamp'], (result) => {
  if (result.consentGiven) {
    showStatusScreen();
    updateStatus();
  } else {
    showConsentScreen();
  }
});

function showConsentScreen() {
  consentScreen.classList.remove('hidden');
  statusScreen.classList.add('hidden');
}

function showStatusScreen() {
  consentScreen.classList.add('hidden');
  statusScreen.classList.remove('hidden');
}

// Give consent
giveConsentBtn.addEventListener('click', async () => {
  await chrome.storage.local.set({
    consentGiven: true,
    consentTimestamp: Date.now()
  });

  // Notify background to sync consent to backend
  chrome.runtime.sendMessage({ type: 'CONSENT_CHANGED', consentGiven: true });

  showStatusScreen();
  updateStatus();
});

// Revoke consent
revokeConsentBtn.addEventListener('click', async () => {
  if (confirm('Are you sure you want to pause monitoring?')) {
    await chrome.storage.local.set({
      consentGiven: false,
      consentRevokedTimestamp: Date.now()
    });

    chrome.runtime.sendMessage({ type: 'CONSENT_CHANGED', consentGiven: false });

    showConsentScreen();
  }
});

// Report phishing
reportPhishingBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, { type: 'REPORT_PHISHING' }, (response) => {
    if (response?.success) {
      alert('✅ Suspicious page reported to security team!');
    }
  });
});

// Update status
async function updateStatus() {
  chrome.runtime.sendMessage({ type: 'GET_STATUS' }, (response) => {
    if (response) {
      if (response.isOnline) {
        connectionStatus.className = 'status-online';
        connectionStatus.innerHTML = '<span class="dot"></span><span>Connected</span>';
      } else {
        connectionStatus.className = 'status-offline';
        connectionStatus.innerHTML = '<span class="dot"></span><span>Offline</span>';
      }
      queueSize.textContent = response.queueSize || 0;
      lastSync.textContent = 'Just now';
    }
  });
}

setInterval(updateStatus, 5000);
