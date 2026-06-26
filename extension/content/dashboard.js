// Dashboard Content Script
// Relays messages between the React Dashboard (localhost:5173) and the Extension Background Script

window.addEventListener('message', (event) => {
  if (event.origin !== 'http://localhost:5173') return;

  if (event.data.type === 'FROM_DASHBOARD') {
    // Intercept PING to immediately respond from the content script, 
    // confirming the extension is injected and active.
    if (event.data.payload.action === 'PING') {
      window.postMessage({
        type: 'FROM_EXTENSION',
        payload: { action: 'PONG' }
      }, 'http://localhost:5173');
      return;
    }

    chrome.runtime.sendMessage({
      type: 'FROM_DASHBOARD',
      payload: event.data.payload
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'FROM_EXTENSION') {
    window.postMessage({
      type: 'FROM_EXTENSION',
      payload: request.payload
    }, 'http://localhost:5173');
  }
});
