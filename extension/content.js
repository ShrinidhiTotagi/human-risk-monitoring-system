// Human Risk Monitor - Content Script
// Monitors REAL websites with privacy-safe telemetry
// DOES NOT capture passwords, OTPs, or sensitive content

const EXTENSION_VERSION = '2.0.0';
const eventCache = new Set();
const CACHE_DURATION = 5000;

// Privacy-safe helper functions
function isPasswordField(element) {
  return element && (
    element.type === 'password' ||
    element.autocomplete === 'current-password' ||
    element.autocomplete === 'new-password' ||
    element.name?.toLowerCase().includes('pass') ||
    element.id?.toLowerCase().includes('pass')
  );
}

function findAssociatedForm(element) {
  return element.form || element.closest('form');
}

function hasLoginContext(form) {
  if (!form) return false;
  
  const formHTML = form.innerHTML.toLowerCase();
  const loginKeywords = ['login', 'signin', 'sign in', 'log in', 'password', 'username', 'email'];
  
  return loginKeywords.some(keyword => formHTML.includes(keyword));
}

function shouldSkipSensitiveContext() {
  const url = window.location.href.toLowerCase();
  const skipPatterns = [
    'chrome://', 'chrome-extension://', 'about:', 'file://'
  ];
  
  return skipPatterns.some(pattern => url.includes(pattern));
}

function getSuspiciousPageIndicators() {
  const indicators = [];
  const reasons = [];
  
  // Check for hidden inputs
  const hiddenInputs = document.querySelectorAll('input[type="hidden"]');
  if (hiddenInputs.length > 10) {
    indicators.push('excessive_hidden_inputs');
    reasons.push(`${hiddenInputs.length} hidden input fields detected`);
  }
  
  // Check for iframes
  const iframes = document.querySelectorAll('iframe');
  if (iframes.length > 3) {
    indicators.push('multiple_iframes');
    reasons.push(`${iframes.length} iframes detected`);
  }
  
  // Check for right-click disabled
  if (document.oncontextmenu !== null) {
    indicators.push('right_click_disabled');
    reasons.push('Right-click is disabled');
  }
  
  // Check for suspicious keywords in URL
  const url = window.location.href.toLowerCase();
  const suspiciousKeywords = ['verify', 'secure', 'account', 'update', 'confirm', 'suspended'];
  const foundKeywords = suspiciousKeywords.filter(kw => url.includes(kw));
  if (foundKeywords.length >= 2) {
    indicators.push('suspicious_url_keywords');
    reasons.push(`Suspicious URL keywords: ${foundKeywords.join(', ')}`);
  }
  
  // Check for excessive external scripts
  const scripts = document.querySelectorAll('script[src]');
  const externalScripts = Array.from(scripts).filter(s => {
    const src = s.src;
    return src && !src.includes(window.location.hostname);
  });
  if (externalScripts.length > 15) {
    indicators.push('excessive_external_scripts');
    reasons.push(`${externalScripts.length} external scripts loaded`);
  }
  
  // Check for suspicious form actions
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    const action = form.action?.toLowerCase() || '';
    if (action && !action.includes(window.location.hostname) && action.startsWith('http')) {
      indicators.push('external_form_action');
      reasons.push('Form submits to external domain');
    }
  });
  
  return { indicators, reasons, count: indicators.length };
}

function buildSafeEventPayload(eventType, additionalData = {}) {
  const url = window.location.href;
  const domain = window.location.hostname;
  const title = document.title;
  
  return {
    event_type: eventType,
    url: url,
    domain: domain,
    title: title,
    timestamp: Date.now(),
    extension_version: EXTENSION_VERSION,
    ...additionalData
  };
}

function deduplicateEvent(eventKey) {
  if (eventCache.has(eventKey)) {
    return true;
  }
  
  eventCache.add(eventKey);
  setTimeout(() => eventCache.delete(eventKey), CACHE_DURATION);
  return false;
}

function sendEvent(payload) {
  if (shouldSkipSensitiveContext()) return;
  
  chrome.runtime.sendMessage({
    type: 'LOG_EVENT',
    payload: payload
  }).catch(err => console.error('Failed to send event:', err));
}

// 1. PAGE VISIT DETECTION
function detectPageVisit() {
  const eventKey = `page_visit_${window.location.href}`;
  if (deduplicateEvent(eventKey)) return;
  
  const suspicious = getSuspiciousPageIndicators();
  
  sendEvent(buildSafeEventPayload('PAGE_VISIT', {
    confidence: 1.0,
    reasons: ['User navigated to page'],
    suspicious_indicators: suspicious.indicators,
    suspicious_reasons: suspicious.reasons,
    suspicious_count: suspicious.count
  }));
}

// 2. PASSWORD FIELD DETECTION
function detectPasswordFields() {
  const passwordFields = document.querySelectorAll('input[type="password"]');
  
  if (passwordFields.length > 0) {
    const eventKey = `password_present_${window.location.href}`;
    if (deduplicateEvent(eventKey)) return;
    
    const forms = new Set();
    passwordFields.forEach(field => {
      const form = findAssociatedForm(field);
      if (form) forms.add(form);
    });
    
    const hasLogin = Array.from(forms).some(form => hasLoginContext(form));
    
    sendEvent(buildSafeEventPayload('PASSWORD_FIELD_PRESENT', {
      confidence: 0.8,
      reasons: [`${passwordFields.length} password field(s) detected`],
      password_field_count: passwordFields.length,
      has_login_context: hasLogin
    }));
  }
}

// 3. PASSWORD FIELD FOCUS (User about to enter password)
function monitorPasswordFieldFocus() {
  document.addEventListener('focusin', (e) => {
    if (isPasswordField(e.target)) {
      const eventKey = `password_focus_${window.location.href}_${Date.now()}`;
      if (deduplicateEvent(eventKey)) return;
      
      const form = findAssociatedForm(e.target);
      const hasLogin = hasLoginContext(form);
      const suspicious = getSuspiciousPageIndicators();
      
      sendEvent(buildSafeEventPayload('PASSWORD_FIELD_FOCUS', {
        confidence: 0.9,
        reasons: ['User focused on password field'],
        has_login_context: hasLogin,
        suspicious_count: suspicious.count,
        suspicious_indicators: suspicious.indicators
      }));
    }
  }, true);
}

// 4. PASSWORD INTERACTION (User typing in password field - NO VALUE CAPTURED)
function monitorPasswordInteraction() {
  document.addEventListener('input', (e) => {
    if (isPasswordField(e.target)) {
      const eventKey = `password_interaction_${window.location.href}`;
      if (deduplicateEvent(eventKey)) return;
      
      const form = findAssociatedForm(e.target);
      const hasLogin = hasLoginContext(form);
      const suspicious = getSuspiciousPageIndicators();
      
      sendEvent(buildSafeEventPayload('PASSWORD_INTERACTION', {
        confidence: 0.95,
        reasons: ['User interacted with password field (no value captured)'],
        has_login_context: hasLogin,
        suspicious_count: suspicious.count
      }));
    }
  }, true);
}

// 5. LOGIN FLOW DETECTION
function detectLoginFlow() {
  const forms = document.querySelectorAll('form');
  
  forms.forEach(form => {
    if (hasLoginContext(form)) {
      const passwordField = Array.from(form.elements).find(el => isPasswordField(el));
      
      if (passwordField) {
        const eventKey = `login_flow_${window.location.href}`;
        if (deduplicateEvent(eventKey)) return;
        
        const suspicious = getSuspiciousPageIndicators();
        
        sendEvent(buildSafeEventPayload('LOGIN_FLOW_DETECTED', {
          confidence: 0.85,
          reasons: ['Login form detected on page'],
          suspicious_count: suspicious.count,
          suspicious_indicators: suspicious.indicators
        }));
      }
    }
  });
}

// 6. CREDENTIAL SUBMIT INTENT (Form submission with password)
function monitorFormSubmission() {
  document.addEventListener('submit', (e) => {
    const form = e.target;
    const passwordField = Array.from(form.elements).find(el => isPasswordField(el));
    
    if (passwordField) {
      const eventKey = `credential_submit_${window.location.href}_${Date.now()}`;
      if (deduplicateEvent(eventKey)) return;
      
      const hasLogin = hasLoginContext(form);
      const suspicious = getSuspiciousPageIndicators();
      const formAction = form.action || window.location.href;
      const isExternalAction = formAction && !formAction.includes(window.location.hostname);
      
      sendEvent(buildSafeEventPayload('CREDENTIAL_SUBMIT_INTENT', {
        confidence: 1.0,
        reasons: ['User submitted form with password field'],
        has_login_context: hasLogin,
        suspicious_count: suspicious.count,
        suspicious_indicators: suspicious.indicators,
        is_external_action: isExternalAction,
        form_action_domain: isExternalAction ? new URL(formAction).hostname : null
      }));
    }
  }, true);
}

// 7. ENTER KEY SUBMIT
function monitorEnterKeySubmit() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && isPasswordField(e.target)) {
      const eventKey = `enter_submit_${window.location.href}_${Date.now()}`;
      if (deduplicateEvent(eventKey)) return;
      
      const form = findAssociatedForm(e.target);
      const hasLogin = hasLoginContext(form);
      const suspicious = getSuspiciousPageIndicators();
      
      sendEvent(buildSafeEventPayload('CREDENTIAL_SUBMIT_INTENT', {
        confidence: 0.95,
        reasons: ['User pressed Enter in password field'],
        submit_method: 'enter_key',
        has_login_context: hasLogin,
        suspicious_count: suspicious.count
      }));
    }
  }, true);
}

// 8. SUBMIT BUTTON CLICK NEAR PASSWORD
function monitorSubmitButtonClick() {
  document.addEventListener('click', (e) => {
    const target = e.target;
    const isSubmitButton = (
      target.type === 'submit' ||
      target.tagName === 'BUTTON' ||
      (target.tagName === 'INPUT' && target.type === 'submit')
    );
    
    if (isSubmitButton) {
      const form = findAssociatedForm(target);
      if (form) {
        const passwordField = Array.from(form.elements).find(el => isPasswordField(el));
        
        if (passwordField) {
          const eventKey = `button_submit_${window.location.href}_${Date.now()}`;
          if (deduplicateEvent(eventKey)) return;
          
          const hasLogin = hasLoginContext(form);
          const suspicious = getSuspiciousPageIndicators();
          
          sendEvent(buildSafeEventPayload('CREDENTIAL_SUBMIT_INTENT', {
            confidence: 0.9,
            reasons: ['User clicked submit button on form with password'],
            submit_method: 'button_click',
            has_login_context: hasLogin,
            suspicious_count: suspicious.count
          }));
        }
      }
    }
  }, true);
}

// 9. LINK CLICK DETECTION
function monitorLinkClicks() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link && link.href) {
      const linkDomain = new URL(link.href).hostname;
      const currentDomain = window.location.hostname;
      
      if (linkDomain !== currentDomain) {
        const eventKey = `link_click_${link.href}_${Date.now()}`;
        if (deduplicateEvent(eventKey)) return;
        
        sendEvent(buildSafeEventPayload('LINK_CLICK', {
          confidence: 0.7,
          reasons: ['User clicked external link'],
          link_url: link.href,
          link_domain: linkDomain,
          link_text: link.textContent?.substring(0, 100)
        }));
      }
    }
  }, true);
}

// 10. DOWNLOAD ATTEMPT DETECTION
function monitorDownloads() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link && link.download) {
      const eventKey = `download_${link.href}_${Date.now()}`;
      if (deduplicateEvent(eventKey)) return;
      
      const suspicious = getSuspiciousPageIndicators();
      
      sendEvent(buildSafeEventPayload('DOWNLOAD_ATTEMPT', {
        confidence: 0.8,
        reasons: ['User attempted to download file'],
        download_url: link.href,
        file_name: link.download,
        suspicious_count: suspicious.count
      }));
    }
  }, true);
}

// 11. DYNAMIC FORM DETECTION (MutationObserver)
function monitorDynamicForms() {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) {
          const passwordFields = node.querySelectorAll?.('input[type="password"]');
          if (passwordFields && passwordFields.length > 0) {
            const eventKey = `dynamic_login_${window.location.href}`;
            if (deduplicateEvent(eventKey)) return;
            
            sendEvent(buildSafeEventPayload('LOGIN_FLOW_DETECTED', {
              confidence: 0.75,
              reasons: ['Login form dynamically added to page'],
              dynamic: true
            }));
          }
        }
      });
    });
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// 12. SUSPICIOUS PAGE SIGNAL
function detectSuspiciousPage() {
  const suspicious = getSuspiciousPageIndicators();
  
  if (suspicious.count >= 3) {
    const eventKey = `suspicious_page_${window.location.href}`;
    if (deduplicateEvent(eventKey)) return;
    
    sendEvent(buildSafeEventPayload('SUSPICIOUS_PAGE_SIGNAL', {
      confidence: 0.85,
      reasons: suspicious.reasons,
      suspicious_indicators: suspicious.indicators,
      suspicious_count: suspicious.count
    }));
  }
}

// Initialize all monitors
function initializeMonitoring() {
  if (shouldSkipSensitiveContext()) {
    console.log('[HRM] Skipping monitoring on sensitive context');
    return;
  }
  
  console.log('[HRM] Initializing real website monitoring...');
  
  detectPageVisit();
  detectPasswordFields();
  detectLoginFlow();
  detectSuspiciousPage();
  
  monitorPasswordFieldFocus();
  monitorPasswordInteraction();
  monitorFormSubmission();
  monitorEnterKeySubmit();
  monitorSubmitButtonClick();
  monitorLinkClicks();
  monitorDownloads();
  monitorDynamicForms();
  
  console.log('[HRM] Monitoring active (privacy-safe mode)');
}

// Start monitoring when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeMonitoring);
} else {
  initializeMonitoring();
}

// Listen for report phishing requests from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'REPORT_PHISHING') {
    sendEvent(buildSafeEventPayload('PHISH_REPORTED', {
      confidence: 1.0,
      reasons: ['User manually reported suspicious page'],
      user_reported: true
    }));
    sendResponse({ success: true });
  }
});
